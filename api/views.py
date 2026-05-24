from rest_framework import viewsets
from .models import Campeon
from .serializers import CampeonSerializer

class CampeonViewSet(viewsets.ModelViewSet):
    queryset = Campeon.objects.all()
    serializer_class = CampeonSerializer