from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    CUSTOMER = "customer"
    ADMIN = "admin"

class OrderStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class DietaryRestriction(str, Enum):
    NONE = "none"
    GLUTEN_FREE = "gluten_free"
    VEGAN = "vegan"
    SUGAR_FREE = "sugar_free"
    NUT_FREE = "nut_free"

class User(BaseModel):
    id: str
    email: EmailStr
    password_hash: str
    first_name: str
    last_name: str
    role: UserRole = UserRole.CUSTOMER
    created_at: datetime = Field(default_factory=datetime.now)

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    first_name: str
    last_name: str
    role: UserRole

class Address(BaseModel):
    id: str
    user_id: str
    street: str
    city: str
    state: str
    zip_code: str
    country: str = "USA"
    is_default: bool = False

class AddressCreate(BaseModel):
    street: str
    city: str
    state: str
    zip_code: str
    country: str = "USA"
    is_default: bool = False

class Cake(BaseModel):
    id: str
    name: str
    description: str
    flavor: str
    occasion: str
    price: float
    image_url: str
    additional_images: List[str] = []
    available_sizes: List[str] = ["6 inch", "8 inch", "10 inch"]
    frosting_options: List[str] = ["Buttercream", "Cream Cheese", "Whipped Cream"]
    dietary_restrictions: List[DietaryRestriction] = [DietaryRestriction.NONE]
    in_stock: bool = True
    created_at: datetime = Field(default_factory=datetime.now)

class CakeCreate(BaseModel):
    name: str
    description: str
    flavor: str
    occasion: str
    price: float
    image_url: str
    additional_images: List[str] = []
    available_sizes: List[str] = ["6 inch", "8 inch", "10 inch"]
    frosting_options: List[str] = ["Buttercream", "Cream Cheese", "Whipped Cream"]
    dietary_restrictions: List[DietaryRestriction] = [DietaryRestriction.NONE]
    in_stock: bool = True

class CakeUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    flavor: Optional[str] = None
    occasion: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    additional_images: Optional[List[str]] = None
    available_sizes: Optional[List[str]] = None
    frosting_options: Optional[List[str]] = None
    dietary_restrictions: Optional[List[DietaryRestriction]] = None
    in_stock: Optional[bool] = None

class Review(BaseModel):
    id: str
    cake_id: str
    user_id: str
    user_name: str
    rating: int = Field(ge=1, le=5)
    comment: str
    created_at: datetime = Field(default_factory=datetime.now)

class ReviewCreate(BaseModel):
    cake_id: str
    rating: int = Field(ge=1, le=5)
    comment: str

class CartItem(BaseModel):
    cake_id: str
    quantity: int
    size: str
    frosting: str
    custom_message: Optional[str] = None

class CartItemAdd(BaseModel):
    cake_id: str
    quantity: int = 1
    size: str
    frosting: str
    custom_message: Optional[str] = None

class Order(BaseModel):
    id: str
    user_id: str
    items: List[CartItem]
    subtotal: float
    shipping_cost: float
    total: float
    shipping_address: Address
    status: OrderStatus = OrderStatus.PENDING
    estimated_delivery: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class OrderCreate(BaseModel):
    items: List[CartItem]
    shipping_address_id: str
    shipping_option: str = "standard"

class OrderUpdate(BaseModel):
    status: OrderStatus

class Testimonial(BaseModel):
    id: str
    user_name: str
    rating: int = Field(ge=1, le=5)
    comment: str
    created_at: datetime = Field(default_factory=datetime.now)
    featured: bool = False

class TestimonialCreate(BaseModel):
    user_name: str
    rating: int = Field(ge=1, le=5)
    comment: str
    featured: bool = False

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
