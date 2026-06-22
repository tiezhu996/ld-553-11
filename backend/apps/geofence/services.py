from decimal import Decimal

from apps.common.constants.enums import VehicleStatus
from apps.geofence.models import Geofence
from apps.vehicles.models import Vehicle


class GeofenceService:
    @staticmethod
    def point_in_polygon(lng: float, lat: float, coordinates: list) -> bool:
        n = len(coordinates)
        if n < 3:
            return False
        inside = False
        j = n - 1
        for i in range(n):
            xi, yi = coordinates[i]
            xj, yj = coordinates[j]
            intersect = ((yi > lat) != (yj > lat)) and (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)
            if intersect:
                inside = not inside
            j = i
        return inside

    @classmethod
    def is_vehicle_outside(cls, vehicle: Vehicle) -> bool:
        fences = Geofence.objects.filter(is_active=True, vehicles=vehicle)
        if not fences.exists():
            return False
        lng = float(vehicle.lng)
        lat = float(vehicle.lat)
        for fence in fences:
            if cls.point_in_polygon(lng, lat, fence.coordinates):
                return False
        return True

    @classmethod
    def list_outside_vehicles(cls) -> list[Vehicle]:
        operating = Vehicle.objects.filter(status=VehicleStatus.OPERATING)
        return [v for v in operating if cls.is_vehicle_outside(v)]

    @classmethod
    def count_outside_vehicles(cls) -> int:
        return len(cls.list_outside_vehicles())

    @staticmethod
    def bind_vehicles(geofence: Geofence, vehicle_ids: list[int]) -> Geofence:
        geofence.vehicles.set(vehicle_ids)
        geofence.save()
        return geofence

    @staticmethod
    def toggle_active(geofence: Geofence) -> Geofence:
        geofence.is_active = not geofence.is_active
        geofence.save(update_fields=["is_active", "updated_at"])
        return geofence
