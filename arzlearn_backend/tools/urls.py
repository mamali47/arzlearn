from rest_framework.routers import DefaultRouter

from .views import AlertViewSet, HoldingViewSet, TradeViewSet

router = DefaultRouter()
router.register('holdings', HoldingViewSet)
router.register('alerts', AlertViewSet)
router.register('trades', TradeViewSet)
urlpatterns = router.urls
