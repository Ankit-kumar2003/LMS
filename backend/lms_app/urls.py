from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'members', views.MemberViewSet)
router.register(r'items', views.ItemViewSet)
router.register(r'transactions', views.TransactionViewSet)
router.register(r'users', views.LmsUserViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', views.login_view, name='login'),
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
]
