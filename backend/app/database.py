from typing import Dict, List, Optional
from app.models import User, Cake, Order, Review, Address, Testimonial
import uuid

class InMemoryDatabase:
    def __init__(self):
        self.users: Dict[str, User] = {}
        self.cakes: Dict[str, Cake] = {}
        self.orders: Dict[str, Order] = {}
        self.reviews: Dict[str, Review] = {}
        self.addresses: Dict[str, Address] = {}
        self.testimonials: Dict[str, Testimonial] = {}
        self.user_emails: Dict[str, str] = {}
        
    def generate_id(self) -> str:
        return str(uuid.uuid4())
    
    def add_user(self, user: User) -> User:
        self.users[user.id] = user
        self.user_emails[user.email] = user.id
        return user
    
    def get_user_by_id(self, user_id: str) -> Optional[User]:
        return self.users.get(user_id)
    
    def get_user_by_email(self, email: str) -> Optional[User]:
        user_id = self.user_emails.get(email)
        if user_id:
            return self.users.get(user_id)
        return None
    
    def get_all_users(self) -> List[User]:
        return list(self.users.values())
    
    def add_cake(self, cake: Cake) -> Cake:
        self.cakes[cake.id] = cake
        return cake
    
    def get_cake_by_id(self, cake_id: str) -> Optional[Cake]:
        return self.cakes.get(cake_id)
    
    def get_all_cakes(self) -> List[Cake]:
        return list(self.cakes.values())
    
    def update_cake(self, cake_id: str, cake: Cake) -> Optional[Cake]:
        if cake_id in self.cakes:
            self.cakes[cake_id] = cake
            return cake
        return None
    
    def delete_cake(self, cake_id: str) -> bool:
        if cake_id in self.cakes:
            del self.cakes[cake_id]
            return True
        return False
    
    def add_order(self, order: Order) -> Order:
        self.orders[order.id] = order
        return order
    
    def get_order_by_id(self, order_id: str) -> Optional[Order]:
        return self.orders.get(order_id)
    
    def get_orders_by_user(self, user_id: str) -> List[Order]:
        return [order for order in self.orders.values() if order.user_id == user_id]
    
    def get_all_orders(self) -> List[Order]:
        return list(self.orders.values())
    
    def update_order(self, order_id: str, order: Order) -> Optional[Order]:
        if order_id in self.orders:
            self.orders[order_id] = order
            return order
        return None
    
    def add_review(self, review: Review) -> Review:
        self.reviews[review.id] = review
        return review
    
    def get_reviews_by_cake(self, cake_id: str) -> List[Review]:
        return [review for review in self.reviews.values() if review.cake_id == cake_id]
    
    def get_all_reviews(self) -> List[Review]:
        return list(self.reviews.values())
    
    def add_address(self, address: Address) -> Address:
        self.addresses[address.id] = address
        return address
    
    def get_address_by_id(self, address_id: str) -> Optional[Address]:
        return self.addresses.get(address_id)
    
    def get_addresses_by_user(self, user_id: str) -> List[Address]:
        return [addr for addr in self.addresses.values() if addr.user_id == user_id]
    
    def update_address(self, address_id: str, address: Address) -> Optional[Address]:
        if address_id in self.addresses:
            self.addresses[address_id] = address
            return address
        return None
    
    def delete_address(self, address_id: str) -> bool:
        if address_id in self.addresses:
            del self.addresses[address_id]
            return True
        return False
    
    def add_testimonial(self, testimonial: Testimonial) -> Testimonial:
        self.testimonials[testimonial.id] = testimonial
        return testimonial
    
    def get_all_testimonials(self) -> List[Testimonial]:
        return list(self.testimonials.values())
    
    def get_featured_testimonials(self) -> List[Testimonial]:
        return [t for t in self.testimonials.values() if t.featured]
    
    def update_testimonial(self, testimonial_id: str, testimonial: Testimonial) -> Optional[Testimonial]:
        if testimonial_id in self.testimonials:
            self.testimonials[testimonial_id] = testimonial
            return testimonial
        return None
    
    def delete_testimonial(self, testimonial_id: str) -> bool:
        if testimonial_id in self.testimonials:
            del self.testimonials[testimonial_id]
            return True
        return False

db = InMemoryDatabase()
