from django.conf import settings
from django.db import models

USER = settings.AUTH_USER_MODEL
KINDS = [('comment', 'کامنت تأییدشده'), ('time', '۵ دقیقه حضور'), ('quiz', 'قبولی آزمون')]


class RewardRule(models.Model):
    kind = models.CharField('فعالیت', max_length=10, choices=KINDS, unique=True)
    xp = models.PositiveIntegerField('امتیاز')
    daily_limit = models.PositiveIntegerField('سقف روزانه (۰ = بدون سقف)', default=0)

    class Meta:
        verbose_name = verbose_name_plural = 'قوانین امتیاز'

    def __str__(self):
        return self.get_kind_display()


class XPEvent(models.Model):
    user = models.ForeignKey(USER, on_delete=models.CASCADE, verbose_name='کاربر')
    kind = models.CharField('فعالیت', max_length=10, choices=KINDS)
    ref = models.CharField(max_length=40)
    amount = models.PositiveIntegerField('امتیاز')
    created_at = models.DateTimeField('تاریخ', auto_now_add=True, db_index=True)

    class Meta:
        unique_together = ('user', 'kind', 'ref')
        verbose_name = verbose_name_plural = 'سوابق امتیاز'


class ActivityClock(models.Model):
    user = models.OneToOneField(USER, on_delete=models.CASCADE)
    last_ping = models.DateTimeField()
    minutes = models.PositiveIntegerField(default=0)


class Badge(models.Model):
    name = models.CharField('نام', max_length=60)
    description = models.CharField('توضیح', max_length=200, blank=True)
    icon = models.ImageField('لوگو', upload_to='badges/', blank=True)
    required_xp = models.PositiveIntegerField('اهدای خودکار با این XP', null=True, blank=True)
    users = models.ManyToManyField(USER, blank=True, related_name='badges', verbose_name='اهدای دستی')

    class Meta:
        verbose_name = 'نشان'
        verbose_name_plural = 'نشان‌ها'

    def __str__(self):
        return self.name


class Quiz(models.Model):
    title = models.CharField('عنوان', max_length=150)
    description = models.TextField('توضیح', blank=True)
    pass_percent = models.PositiveIntegerField('درصد قبولی', default=60)
    is_active = models.BooleanField('فعال', default=True)

    class Meta:
        verbose_name = 'آزمون'
        verbose_name_plural = 'آزمون‌ها'

    def __str__(self):
        return self.title


class Question(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    text = models.TextField('سؤال')
    choice1 = models.CharField('گزینه ۱', max_length=200)
    choice2 = models.CharField('گزینه ۲', max_length=200)
    choice3 = models.CharField('گزینه ۳', max_length=200)
    choice4 = models.CharField('گزینه ۴', max_length=200)
    correct = models.PositiveSmallIntegerField('گزینه صحیح', choices=[(i, str(i)) for i in range(1, 5)])

    class Meta:
        verbose_name = 'سؤال'
        verbose_name_plural = 'سؤال‌ها'


class QuizAttempt(models.Model):
    user = models.ForeignKey(USER, on_delete=models.CASCADE, verbose_name='کاربر')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, verbose_name='آزمون')
    score = models.PositiveIntegerField('درصد')
    saved = models.BooleanField('ثبت در پروفایل', default=False)
    created_at = models.DateTimeField('تاریخ', auto_now_add=True)

    class Meta:
        verbose_name = 'نتیجه آزمون'
        verbose_name_plural = 'نتایج آزمون'


class RetakeCredit(models.Model):
    """تا وقتی درگاه نیست، ادمین بعد از دریافت ۳۰ هزار تومان دستی اضافه می‌کند."""

    user = models.ForeignKey(USER, on_delete=models.CASCADE, verbose_name='کاربر')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, verbose_name='آزمون')
    remaining = models.PositiveIntegerField('دفعات باقی‌مانده', default=1)

    class Meta:
        unique_together = ('user', 'quiz')
        verbose_name = verbose_name_plural = 'مجوز آزمون مجدد'
