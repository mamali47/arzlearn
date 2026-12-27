from django.db import models


class Term(models.Model):
    title = models.CharField('اصطلاح', max_length=100, unique=True)
    english = models.CharField('معادل انگلیسی', max_length=100, blank=True)
    definition = models.TextField('توضیح')
    is_active = models.BooleanField('نمایش در سایت', default=True)

    class Meta:
        verbose_name = 'اصطلاح'
        verbose_name_plural = 'اصطلاحات'
        ordering = ['title']

    def __str__(self):
        return self.title
