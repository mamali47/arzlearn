from django.contrib import admin

from .models import Term


@admin.register(Term)
class TermAdmin(admin.ModelAdmin):
    list_display = ('title', 'english', 'is_active')
    list_editable = ('is_active',)
    search_fields = ('title', 'english', 'definition')
