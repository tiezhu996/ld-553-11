from django.db import models

from apps.vehicles.models import Vehicle


class Geofence(models.Model):
    name = models.CharField(max_length=100)
    description = models.CharField(max_length=500, blank=True)
    coordinates = models.JSONField(help_text="多边形顶点坐标列表，格式：[[lng, lat], ...]")
    is_active = models.BooleanField(default=True)
    vehicles = models.ManyToManyField(Vehicle, related_name="geofences", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name
