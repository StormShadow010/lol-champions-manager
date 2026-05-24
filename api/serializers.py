from rest_framework import serializers
from .models import Campeon

class CampeonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Campeon
        fields = '__all__'