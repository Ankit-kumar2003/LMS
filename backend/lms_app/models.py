from django.db import models


class Member(models.Model):
    """Library membership record."""

    TERM_CHOICES = [
        ('6_months', 'Six Months'),
        ('1_year', 'One Year'),
        ('2_years', 'Two Years'),
    ]
    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    ]

    membership_id = models.CharField(max_length=20, unique=True, editable=False)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    contact_name = models.CharField(max_length=150, blank=True, default='')
    contact_address = models.TextField(blank=True, default='')
    contact_phone = models.CharField(max_length=20, blank=True, default='')
    aadhar_card_no = models.CharField(max_length=20, blank=True, default='')
    term = models.CharField(max_length=10, choices=TERM_CHOICES, default='6_months')
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        """Auto-generate membership_id on creation."""
        if not self.membership_id:
            last = Member.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.membership_id = f'MEM-{next_id:06d}'
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.membership_id} - {self.first_name} {self.last_name}'

    class Meta:
        ordering = ['-created_at']


class Item(models.Model):
    """Book or Movie in the library catalog."""

    TYPE_CHOICES = [
        ('Book', 'Book'),
        ('Movie', 'Movie'),
    ]
    CATEGORY_CHOICES = [
        ('Science', 'Science'),
        ('Economics', 'Economics'),
        ('Fiction', 'Fiction'),
        ('Children', 'Children'),
        ('Personal Development', 'Personal Development'),
    ]
    STATUS_CHOICES = [
        ('Available', 'Available'),
        ('Issued', 'Issued'),
    ]

    serial_no = models.CharField(max_length=30, unique=True, editable=False)
    title = models.CharField(max_length=255)
    creator = models.CharField(
        max_length=200, help_text='Author (for books) or Director (for movies)'
    )
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, default='Book')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='Available')
    cost = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    procurement_date = models.DateField()
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Category prefix mapping used for serial number generation
    CATEGORY_PREFIX = {
        'Science': 'SC',
        'Economics': 'EC',
        'Fiction': 'FC',
        'Children': 'CH',
        'Personal Development': 'PD',
    }

    def save(self, *args, **kwargs):
        """Auto-generate serial_no on creation based on category and type."""
        if not self.serial_no:
            prefix = self.CATEGORY_PREFIX.get(self.category, 'XX')
            type_code = 'B' if self.type == 'Book' else 'M'
            # Count existing items in the same category + type to determine sequence
            count = Item.objects.filter(category=self.category, type=self.type).count()
            self.serial_no = f'{prefix}-{type_code}-{count + 1:06d}'
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.serial_no} - {self.title} ({self.type})'

    class Meta:
        ordering = ['category', 'title']


class Transaction(models.Model):
    """Record of book/movie issue, return, or request."""

    STATUS_CHOICES = [
        ('Issued', 'Issued'),
        ('Returned', 'Returned'),
        ('Request', 'Request'),
    ]

    item = models.ForeignKey(Item, on_delete=models.CASCADE, related_name='transactions')
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='transactions')
    issue_date = models.DateField()
    return_date = models.DateField(help_text='Expected return date')
    actual_return_date = models.DateField(null=True, blank=True)
    fine_calculated = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    fine_paid = models.BooleanField(default=False)
    remarks = models.TextField(blank=True, default='')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Issued')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Fine rate: amount per overdue day
    DAILY_FINE_RATE = 1.00

    def calculate_fine(self):
        """Compute overdue fine based on actual vs expected return date."""
        if self.actual_return_date and self.actual_return_date > self.return_date:
            overdue_days = (self.actual_return_date - self.return_date).days
            return round(overdue_days * self.DAILY_FINE_RATE, 2)
        return 0

    def save(self, *args, **kwargs):
        """Auto-calculate fine before saving."""
        if self.actual_return_date:
            self.fine_calculated = self.calculate_fine()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'TX-{self.id:06d} | {self.item.title} -> {self.member.membership_id}'

    class Meta:
        ordering = ['-created_at']


class LmsUser(models.Model):
    """Application user with role-based access (Admin / Regular User)."""

    username = models.CharField(max_length=50, unique=True)
    password = models.CharField(max_length=128)
    name = models.CharField(max_length=150)
    is_admin = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        role = 'Admin' if self.is_admin else 'User'
        return f'{self.username} ({role})'

    class Meta:
        ordering = ['username']
