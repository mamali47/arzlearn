from django.contrib import admin

from .models import MarketSnapshot, Price, WatchlistItem


@admin.register(Price)
class PriceAdmin(admin.ModelAdmin):
    list_display = ('symbol', 'name_fa', 'rank', 'price_value', 'is_active', 'is_featured', 'home_order')
    list_editable = ('name_fa', 'is_active', 'is_featured', 'home_order')
    search_fields = ('symbol', 'name_fa', 'coingecko_id')
    list_filter = ('is_featured', 'is_active')
    readonly_fields = ('updated_at',)


@admin.register(MarketSnapshot)
class MarketSnapshotAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'show_fear_greed', 'show_trending', 'updated_at')


@admin.register(WatchlistItem)
class WatchlistAdmin(admin.ModelAdmin):
    list_display = ('user', 'price')
