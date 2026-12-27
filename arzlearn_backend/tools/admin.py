from django.contrib import admin

from .models import Holding, PriceAlert, Subscription, Trade


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ('user', 'active_until')
    autocomplete_fields = ('user',)


@admin.register(Holding)
class HoldingAdmin(admin.ModelAdmin):
    list_display = ('user', 'price', 'exchange', 'amount')


@admin.register(Trade)
class TradeAdmin(admin.ModelAdmin):
    list_display = ('user', 'symbol', 'side', 'date')


@admin.register(PriceAlert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ('user', 'price', 'direction', 'target', 'triggered_at')
