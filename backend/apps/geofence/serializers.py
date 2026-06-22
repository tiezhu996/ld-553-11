from rest_framework import serializers

from apps.vehicles.models import Vehicle
from apps.vehicles.serializers import VehicleSerializer
from apps.geofence.models import Geofence


class GeofenceSerializer(serializers.ModelSerializer):
    vehicle_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Vehicle.objects.all(),
        source="vehicles", write_only=True, required=False
    )
    vehicle_details = VehicleSerializer(source="vehicles", many=True, read_only=True)
    is_outside_count = serializers.SerializerMethodField()

    class Meta:
        model = Geofence
        fields = "__all__"

    def get_is_outside_count(self, obj) -> int:
        from apps.geofence.services import GeofenceService
        return sum(1 for v in obj.vehicles.all() if GeofenceService.is_vehicle_outside(v))
