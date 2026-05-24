from rest_framework.routers import DefaultRouter
from .views import CampeonViewSet

router = DefaultRouter()
router.register(r'campeones', CampeonViewSet)

urlpatterns = router.urls