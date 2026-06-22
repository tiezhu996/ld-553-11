from rest_framework import decorators, response, viewsets

from apps.common.permissions import IsOperatorOrAdmin
from apps.geofence.models import Geofence
from apps.geofence.serializers import GeofenceSerializer
from apps.geofence.services import GeofenceService


class GeofenceViewSet(viewsets.ModelViewSet):
    serializer_class = GeofenceSerializer
    permission_classes = [IsOperatorOrAdmin]

    def get_queryset(self):
        qs = Geofence.objects.prefetch_related("vehicles", "vehicles__driver").all()
        if active := self.request.query_params.get("is_active"):
            qs = qs.filter(is_active=(active.lower() == "true"))
        return qs

    @decorators.action(detail=True, methods=["patch"], url_path="toggle-active")
    def toggle_active(self, request, pk=None):
        return response.Response(GeofenceSerializer(GeofenceService.toggle_active(self.get_object())).data)

    @decorators.action(detail=True, methods=["post"], url_path="bind-vehicles")
    def bind_vehicles(self, request, pk=None):
        fence = self.get_object()
        GeofenceService.bind_vehicles(fence, request.data.get("vehicle_ids", []))
        return response.Response(GeofenceSerializer(fence).data)

    @decorators.action(detail=False, methods=["get"], url_path="outside-vehicles")
    def outside_vehicles(self, request):
        from apps.vehicles.serializers import VehicleSerializer
        vehicles = GeofenceService.list_outside_vehicles()
        return response.Response(VehicleSerializer(vehicles, many=True).data)
