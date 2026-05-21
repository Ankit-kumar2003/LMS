"""
Management command to seed the database with initial data.
Usage: python manage.py seed_db
"""

from django.core.management.base import BaseCommand
from lms_app.models import Member, Item, Transaction, LmsUser
from datetime import date, timedelta
from decimal import Decimal


class Command(BaseCommand):
    help = 'Seed the database with initial library data'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...\n')

        # ─── 1. Create default users ─────────────────────────────
        self._seed_users()

        # ─── 2. Create sample members ────────────────────────────
        self._seed_members()

        # ─── 3. Create sample books & movies ─────────────────────
        self._seed_items()

        # ─── 4. Create sample transactions ───────────────────────
        self._seed_transactions()

        self.stdout.write(self.style.SUCCESS('\nDatabase seeded successfully!'))

    def _seed_users(self):
        """Create admin and regular user accounts."""
        users = [
            {'username': 'adm', 'password': 'adm', 'name': 'Administrator', 'is_admin': True},
            {'username': 'user', 'password': 'user', 'name': 'Regular User', 'is_admin': False},
        ]
        for u in users:
            obj, created = LmsUser.objects.get_or_create(
                username=u['username'],
                defaults=u,
            )
            status = 'CREATED' if created else 'EXISTS'
            self.stdout.write(f'  [{status}] User: {obj.username} ({obj.name})')

    def _seed_members(self):
        """Create sample library members."""
        today = date.today()
        members = [
            {
                'first_name': 'Rahul', 'last_name': 'Sharma',
                'contact_name': 'Rahul Sharma', 'contact_phone': '9876543210',
                'contact_address': '123 MG Road, Delhi',
                'aadhar_card_no': '1234-5678-9012',
                'term': '1_year',
                'start_date': today - timedelta(days=60),
                'end_date': today + timedelta(days=305),
            },
            {
                'first_name': 'Priya', 'last_name': 'Patel',
                'contact_name': 'Priya Patel', 'contact_phone': '9988776655',
                'contact_address': '456 Park Street, Mumbai',
                'aadhar_card_no': '2345-6789-0123',
                'term': '6_months',
                'start_date': today - timedelta(days=30),
                'end_date': today + timedelta(days=150),
            },
            {
                'first_name': 'Amit', 'last_name': 'Kumar',
                'contact_name': 'Amit Kumar', 'contact_phone': '9112233445',
                'contact_address': '789 Lake View, Bangalore',
                'aadhar_card_no': '3456-7890-1234',
                'term': '2_years',
                'start_date': today - timedelta(days=90),
                'end_date': today + timedelta(days=640),
            },
            {
                'first_name': 'Sneha', 'last_name': 'Reddy',
                'contact_name': 'Sneha Reddy', 'contact_phone': '9001122334',
                'contact_address': '12 Jubilee Hills, Hyderabad',
                'aadhar_card_no': '4567-8901-2345',
                'term': '1_year',
                'start_date': today - timedelta(days=15),
                'end_date': today + timedelta(days=350),
            },
        ]
        for m in members:
            existing = Member.objects.filter(
                first_name=m['first_name'], last_name=m['last_name']
            ).first()
            if existing:
                self.stdout.write(f'  [EXISTS] Member: {existing.membership_id}')
            else:
                obj = Member.objects.create(**m)
                self.stdout.write(f'  [CREATED] Member: {obj.membership_id} — {obj.first_name} {obj.last_name}')

    def _seed_items(self):
        """Create sample books and movies across all categories."""
        today = date.today()
        items = [
            # Science Books
            {'title': 'A Brief History of Time', 'creator': 'Stephen Hawking', 'category': 'Science', 'type': 'Book', 'cost': Decimal('350'), 'procurement_date': today - timedelta(days=365)},
            {'title': 'The Selfish Gene', 'creator': 'Richard Dawkins', 'category': 'Science', 'type': 'Book', 'cost': Decimal('290'), 'procurement_date': today - timedelta(days=200)},
            {'title': 'Cosmos', 'creator': 'Carl Sagan', 'category': 'Science', 'type': 'Book', 'cost': Decimal('400'), 'procurement_date': today - timedelta(days=180)},
            # Science Movies
            {'title': 'Interstellar', 'creator': 'Christopher Nolan', 'category': 'Science', 'type': 'Movie', 'cost': Decimal('200'), 'procurement_date': today - timedelta(days=300)},
            # Economics Books
            {'title': 'Freakonomics', 'creator': 'Steven Levitt', 'category': 'Economics', 'type': 'Book', 'cost': Decimal('320'), 'procurement_date': today - timedelta(days=250)},
            {'title': 'The Wealth of Nations', 'creator': 'Adam Smith', 'category': 'Economics', 'type': 'Book', 'cost': Decimal('500'), 'procurement_date': today - timedelta(days=400)},
            # Economics Movies
            {'title': 'The Big Short', 'creator': 'Adam McKay', 'category': 'Economics', 'type': 'Movie', 'cost': Decimal('180'), 'procurement_date': today - timedelta(days=150)},
            # Fiction Books
            {'title': 'The Great Gatsby', 'creator': 'F. Scott Fitzgerald', 'category': 'Fiction', 'type': 'Book', 'cost': Decimal('250'), 'procurement_date': today - timedelta(days=500)},
            {'title': '1984', 'creator': 'George Orwell', 'category': 'Fiction', 'type': 'Book', 'cost': Decimal('280'), 'procurement_date': today - timedelta(days=450)},
            {'title': 'To Kill a Mockingbird', 'creator': 'Harper Lee', 'category': 'Fiction', 'type': 'Book', 'cost': Decimal('300'), 'procurement_date': today - timedelta(days=350)},
            # Fiction Movies
            {'title': 'Inception', 'creator': 'Christopher Nolan', 'category': 'Fiction', 'type': 'Movie', 'cost': Decimal('220'), 'procurement_date': today - timedelta(days=280)},
            # Children Books
            {'title': 'Charlotte\'s Web', 'creator': 'E.B. White', 'category': 'Children', 'type': 'Book', 'cost': Decimal('180'), 'procurement_date': today - timedelta(days=200)},
            {'title': 'The Cat in the Hat', 'creator': 'Dr. Seuss', 'category': 'Children', 'type': 'Book', 'cost': Decimal('150'), 'procurement_date': today - timedelta(days=180)},
            # Children Movies
            {'title': 'Finding Nemo', 'creator': 'Andrew Stanton', 'category': 'Children', 'type': 'Movie', 'cost': Decimal('200'), 'procurement_date': today - timedelta(days=250)},
            # Personal Development Books
            {'title': 'Atomic Habits', 'creator': 'James Clear', 'category': 'Personal Development', 'type': 'Book', 'cost': Decimal('350'), 'procurement_date': today - timedelta(days=120)},
            {'title': 'Think and Grow Rich', 'creator': 'Napoleon Hill', 'category': 'Personal Development', 'type': 'Book', 'cost': Decimal('270'), 'procurement_date': today - timedelta(days=300)},
            # Personal Development Movies
            {'title': 'The Pursuit of Happyness', 'creator': 'Gabriele Muccino', 'category': 'Personal Development', 'type': 'Movie', 'cost': Decimal('190'), 'procurement_date': today - timedelta(days=200)},
        ]
        for item_data in items:
            existing = Item.objects.filter(
                title=item_data['title'], type=item_data['type']
            ).first()
            if existing:
                self.stdout.write(f'  [EXISTS] Item: {existing.serial_no}')
            else:
                obj = Item.objects.create(**item_data)
                self.stdout.write(f'  [CREATED] Item: {obj.serial_no} — {obj.title}')

    def _seed_transactions(self):
        """Create a few sample transactions for testing."""
        today = date.today()
        members = list(Member.objects.all()[:3])
        items = list(Item.objects.filter(status='Available')[:3])

        if len(members) < 2 or len(items) < 2:
            self.stdout.write('  [SKIP] Not enough members/items for sample transactions')
            return

        transactions = [
            # Active issue (not overdue)
            {
                'item': items[0], 'member': members[0],
                'issue_date': today - timedelta(days=5),
                'return_date': today + timedelta(days=9),
                'status': 'Issued',
            },
            # Overdue issue (past return date)
            {
                'item': items[1], 'member': members[1],
                'issue_date': today - timedelta(days=20),
                'return_date': today - timedelta(days=6),
                'status': 'Issued',
            },
        ]
        for tx_data in transactions:
            existing = Transaction.objects.filter(
                item=tx_data['item'], member=tx_data['member'], status='Issued'
            ).first()
            if existing:
                self.stdout.write(f'  [EXISTS] Transaction: {existing}')
            else:
                obj = Transaction.objects.create(**tx_data)
                # Mark item as Issued
                tx_data['item'].status = 'Issued'
                tx_data['item'].save()
                self.stdout.write(f'  [CREATED] Transaction: {obj}')
