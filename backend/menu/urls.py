from django.urls import path
from .views import MenuItemListView, MenuItemDetailView, OrderListView

urlpatterns = [
    path('menu/', MenuItemListView.as_view(), name='menu-list'),
    path('menu/<int:pk>/', MenuItemDetailView.as_view(), name='menu-detail'),
    path('order/', OrderListView.as_view(), name='order-list'),
]