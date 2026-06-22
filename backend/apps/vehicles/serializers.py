from rest_framework import serializers

from apps.geofence.services import GeofenceService
from apps.users.serializers import UserSerializer
from apps.vehicles.models import Vehicle


class VehicleSerializer(serializers.ModelSerializer):
    driver_detail = UserSerializer(source="driver", read_only=True)
    is_out_of_geofence = serializers.SerializerMethodField()

    class Meta:
        model = Vehicle
        fields = "__all__"

    def get_is_out_of_geofence(self, obj) -> bool:
        return GeofenceService.is_vehicle_outside(obj)
