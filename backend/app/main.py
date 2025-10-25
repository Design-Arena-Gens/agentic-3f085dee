from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from datetime import datetime, timedelta
from app.models import (
    User, UserCreate, UserLogin, UserResponse, UserRole, Token,
    Cake, CakeCreate, CakeUpdate,
    Order, OrderCreate, OrderUpdate, OrderStatus,
    Review, ReviewCreate,
    Address, AddressCreate,
    Testimonial, TestimonialCreate,
    CartItemAdd, DietaryRestriction
)
from app.database import db
from app.auth import (
    get_password_hash, authenticate_user, create_access_token,
    get_current_user, get_current_admin, ACCESS_TOKEN_EXPIRE_MINUTES
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def init_sample_data():
    admin_id = db.generate_id()
    admin = User(
        id=admin_id,
        email="admin@cakeshop.com",
        password_hash=get_password_hash("admin123"),
        first_name="Admin",
        last_name="User",
        role=UserRole.ADMIN
    )
    db.add_user(admin)
    
    sample_cakes = [
        {
            "name": "Classic Vanilla Dream",
            "description": "A timeless vanilla cake with smooth buttercream frosting, perfect for any celebration",
            "flavor": "Vanilla",
            "occasion": "Birthday",
            "price": 45.00,
            "image_url": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800",
            "additional_images": [
                "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=800",
                "https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=800"
            ]
        },
        {
            "name": "Chocolate Indulgence",
            "description": "Rich chocolate cake layered with decadent chocolate ganache",
            "flavor": "Chocolate",
            "occasion": "Birthday",
            "price": 50.00,
            "image_url": "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=800",
            "additional_images": [
                "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800"
            ]
        },
        {
            "name": "Red Velvet Romance",
            "description": "Luxurious red velvet cake with cream cheese frosting, ideal for romantic occasions",
            "flavor": "Red Velvet",
            "occasion": "Wedding",
            "price": 55.00,
            "image_url": "https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e?w=800",
            "additional_images": []
        },
        {
            "name": "Lemon Sunshine",
            "description": "Light and refreshing lemon cake with tangy lemon buttercream",
            "flavor": "Lemon",
            "occasion": "Summer Party",
            "price": 48.00,
            "image_url": "https://images.unsplash.com/photo-1519915212116-7cfef71f1d3e?w=800",
            "additional_images": []
        },
        {
            "name": "Strawberry Delight",
            "description": "Fresh strawberry cake with whipped cream and strawberry compote",
            "flavor": "Strawberry",
            "occasion": "Birthday",
            "price": 52.00,
            "image_url": "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800",
            "additional_images": []
        },
        {
            "name": "Carrot Garden",
            "description": "Moist carrot cake with cream cheese frosting and walnuts",
            "flavor": "Carrot",
            "occasion": "Any",
            "price": 47.00,
            "image_url": "https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=800",
            "additional_images": [],
            "dietary_restrictions": ["nut_free"]
        },
        {
            "name": "Funfetti Celebration",
            "description": "Colorful vanilla cake with rainbow sprinkles and vanilla buttercream",
            "flavor": "Vanilla",
            "occasion": "Kids Birthday",
            "price": 43.00,
            "image_url": "https://images.unsplash.com/photo-1535141192574-5d4897c12636?w=800",
            "additional_images": []
        },
        {
            "name": "Tiramisu Tower",
            "description": "Coffee-soaked layers with mascarpone cream, an Italian classic",
            "flavor": "Coffee",
            "occasion": "Dinner Party",
            "price": 58.00,
            "image_url": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800",
            "additional_images": []
        },
        {
            "name": "Coconut Paradise",
            "description": "Tropical coconut cake with coconut cream frosting",
            "flavor": "Coconut",
            "occasion": "Summer Party",
            "price": 49.00,
            "image_url": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800",
            "additional_images": []
        },
        {
            "name": "Gluten-Free Chocolate",
            "description": "Delicious gluten-free chocolate cake that everyone can enjoy",
            "flavor": "Chocolate",
            "occasion": "Any",
            "price": 54.00,
            "image_url": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800",
            "additional_images": [],
            "dietary_restrictions": ["gluten_free"]
        },
        {
            "name": "Vegan Vanilla",
            "description": "Plant-based vanilla cake with dairy-free frosting",
            "flavor": "Vanilla",
            "occasion": "Any",
            "price": 51.00,
            "image_url": "https://images.unsplash.com/photo-1557925923-cd4648e211a0?w=800",
            "additional_images": [],
            "dietary_restrictions": ["vegan"]
        },
        {
            "name": "Wedding White Elegance",
            "description": "Elegant white cake with delicate floral decorations, perfect for weddings",
            "flavor": "Vanilla",
            "occasion": "Wedding",
            "price": 75.00,
            "image_url": "https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=800",
            "additional_images": []
        }
    ]
    
    for cake_data in sample_cakes:
        cake_id = db.generate_id()
        cake = Cake(id=cake_id, **cake_data)
        db.add_cake(cake)
    
    testimonials = [
        {
            "user_name": "Sarah Johnson",
            "rating": 5,
            "comment": "The chocolate cake was absolutely divine! Everyone at the party loved it.",
            "featured": True
        },
        {
            "user_name": "Michael Chen",
            "rating": 5,
            "comment": "Best wedding cake ever! Beautiful design and tasted amazing.",
            "featured": True
        },
        {
            "user_name": "Emily Rodriguez",
            "rating": 5,
            "comment": "The lemon cake was so fresh and delicious. Will definitely order again!",
            "featured": True
        }
    ]
    
    for testimonial_data in testimonials:
        testimonial_id = db.generate_id()
        testimonial = Testimonial(id=testimonial_id, **testimonial_data)
        db.add_testimonial(testimonial)

init_sample_data()

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing_user = db.get_user_by_email(user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    user_id = db.generate_id()
    user = User(
        id=user_id,
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        role=UserRole.CUSTOMER
    )
    db.add_user(user)
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id}, expires_delta=access_token_expires
    )
    
    return Token(
        access_token=access_token,
        user=UserResponse(
            id=user.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            role=user.role
        )
    )

@app.post("/api/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = authenticate_user(user_data.email, user_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id}, expires_delta=access_token_expires
    )
    
    return Token(
        access_token=access_token,
        user=UserResponse(
            id=user.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            role=user.role
        )
    )

@app.get("/api/auth/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        first_name=current_user.first_name,
        last_name=current_user.last_name,
        role=current_user.role
    )

@app.get("/api/cakes", response_model=List[Cake])
async def get_cakes(
    flavor: Optional[str] = None,
    occasion: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    dietary: Optional[str] = None,
    sort_by: Optional[str] = None
):
    cakes = db.get_all_cakes()
    
    if flavor:
        cakes = [c for c in cakes if c.flavor.lower() == flavor.lower()]
    if occasion:
        cakes = [c for c in cakes if c.occasion.lower() == occasion.lower()]
    if min_price is not None:
        cakes = [c for c in cakes if c.price >= min_price]
    if max_price is not None:
        cakes = [c for c in cakes if c.price <= max_price]
    if dietary:
        cakes = [c for c in cakes if dietary in [d.value for d in c.dietary_restrictions]]
    
    if sort_by == "price_asc":
        cakes.sort(key=lambda x: x.price)
    elif sort_by == "price_desc":
        cakes.sort(key=lambda x: x.price, reverse=True)
    elif sort_by == "name":
        cakes.sort(key=lambda x: x.name)
    
    return cakes

@app.get("/api/cakes/{cake_id}", response_model=Cake)
async def get_cake(cake_id: str):
    cake = db.get_cake_by_id(cake_id)
    if not cake:
        raise HTTPException(status_code=404, detail="Cake not found")
    return cake

@app.post("/api/cakes", response_model=Cake)
async def create_cake(cake_data: CakeCreate, current_user: User = Depends(get_current_admin)):
    cake_id = db.generate_id()
    cake = Cake(id=cake_id, **cake_data.model_dump())
    return db.add_cake(cake)

@app.put("/api/cakes/{cake_id}", response_model=Cake)
async def update_cake(
    cake_id: str,
    cake_data: CakeUpdate,
    current_user: User = Depends(get_current_admin)
):
    existing_cake = db.get_cake_by_id(cake_id)
    if not existing_cake:
        raise HTTPException(status_code=404, detail="Cake not found")
    
    update_data = cake_data.model_dump(exclude_unset=True)
    updated_cake = existing_cake.model_copy(update=update_data)
    
    result = db.update_cake(cake_id, updated_cake)
    if not result:
        raise HTTPException(status_code=404, detail="Cake not found")
    return result

@app.delete("/api/cakes/{cake_id}")
async def delete_cake(cake_id: str, current_user: User = Depends(get_current_admin)):
    if not db.delete_cake(cake_id):
        raise HTTPException(status_code=404, detail="Cake not found")
    return {"message": "Cake deleted successfully"}

@app.get("/api/cakes/{cake_id}/reviews", response_model=List[Review])
async def get_cake_reviews(cake_id: str):
    return db.get_reviews_by_cake(cake_id)

@app.post("/api/reviews", response_model=Review)
async def create_review(
    review_data: ReviewCreate,
    current_user: User = Depends(get_current_user)
):
    cake = db.get_cake_by_id(review_data.cake_id)
    if not cake:
        raise HTTPException(status_code=404, detail="Cake not found")
    
    review_id = db.generate_id()
    review = Review(
        id=review_id,
        cake_id=review_data.cake_id,
        user_id=current_user.id,
        user_name=f"{current_user.first_name} {current_user.last_name}",
        rating=review_data.rating,
        comment=review_data.comment
    )
    return db.add_review(review)

@app.get("/api/addresses", response_model=List[Address])
async def get_addresses(current_user: User = Depends(get_current_user)):
    return db.get_addresses_by_user(current_user.id)

@app.post("/api/addresses", response_model=Address)
async def create_address(
    address_data: AddressCreate,
    current_user: User = Depends(get_current_user)
):
    address_id = db.generate_id()
    address = Address(
        id=address_id,
        user_id=current_user.id,
        **address_data.model_dump()
    )
    return db.add_address(address)

@app.put("/api/addresses/{address_id}", response_model=Address)
async def update_address(
    address_id: str,
    address_data: AddressCreate,
    current_user: User = Depends(get_current_user)
):
    existing_address = db.get_address_by_id(address_id)
    if not existing_address or existing_address.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Address not found")
    
    updated_address = Address(
        id=address_id,
        user_id=current_user.id,
        **address_data.model_dump()
    )
    result = db.update_address(address_id, updated_address)
    if not result:
        raise HTTPException(status_code=404, detail="Address not found")
    return result

@app.delete("/api/addresses/{address_id}")
async def delete_address(
    address_id: str,
    current_user: User = Depends(get_current_user)
):
    existing_address = db.get_address_by_id(address_id)
    if not existing_address or existing_address.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Address not found")
    
    if not db.delete_address(address_id):
        raise HTTPException(status_code=404, detail="Address not found")
    return {"message": "Address deleted successfully"}

@app.post("/api/orders", response_model=Order)
async def create_order(
    order_data: OrderCreate,
    current_user: User = Depends(get_current_user)
):
    address = db.get_address_by_id(order_data.shipping_address_id)
    if not address or address.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Address not found")
    
    subtotal = 0
    for item in order_data.items:
        cake = db.get_cake_by_id(item.cake_id)
        if not cake:
            raise HTTPException(status_code=404, detail=f"Cake {item.cake_id} not found")
        subtotal += cake.price * item.quantity
    
    shipping_cost = 10.00 if order_data.shipping_option == "standard" else 20.00
    total = subtotal + shipping_cost
    
    estimated_delivery = "5-7 business days" if order_data.shipping_option == "standard" else "2-3 business days"
    
    order_id = db.generate_id()
    order = Order(
        id=order_id,
        user_id=current_user.id,
        items=order_data.items,
        subtotal=subtotal,
        shipping_cost=shipping_cost,
        total=total,
        shipping_address=address,
        status=OrderStatus.PENDING,
        estimated_delivery=estimated_delivery
    )
    return db.add_order(order)

@app.get("/api/orders", response_model=List[Order])
async def get_orders(current_user: User = Depends(get_current_user)):
    if current_user.role == UserRole.ADMIN:
        return db.get_all_orders()
    return db.get_orders_by_user(current_user.id)

@app.get("/api/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, current_user: User = Depends(get_current_user)):
    order = db.get_order_by_id(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if current_user.role != UserRole.ADMIN and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    
    return order

@app.put("/api/orders/{order_id}", response_model=Order)
async def update_order_status(
    order_id: str,
    order_update: OrderUpdate,
    current_user: User = Depends(get_current_admin)
):
    order = db.get_order_by_id(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = order_update.status
    order.updated_at = datetime.now()
    
    result = db.update_order(order_id, order)
    if not result:
        raise HTTPException(status_code=404, detail="Order not found")
    return result

@app.get("/api/testimonials", response_model=List[Testimonial])
async def get_testimonials(featured_only: bool = False):
    if featured_only:
        return db.get_featured_testimonials()
    return db.get_all_testimonials()

@app.post("/api/testimonials", response_model=Testimonial)
async def create_testimonial(
    testimonial_data: TestimonialCreate,
    current_user: User = Depends(get_current_admin)
):
    testimonial_id = db.generate_id()
    testimonial = Testimonial(id=testimonial_id, **testimonial_data.model_dump())
    return db.add_testimonial(testimonial)

@app.put("/api/testimonials/{testimonial_id}", response_model=Testimonial)
async def update_testimonial(
    testimonial_id: str,
    testimonial_data: TestimonialCreate,
    current_user: User = Depends(get_current_admin)
):
    existing = db.get_all_testimonials()
    found = None
    for t in existing:
        if t.id == testimonial_id:
            found = t
            break
    
    if not found:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    
    updated = Testimonial(id=testimonial_id, **testimonial_data.model_dump())
    result = db.update_testimonial(testimonial_id, updated)
    if not result:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    return result

@app.delete("/api/testimonials/{testimonial_id}")
async def delete_testimonial(
    testimonial_id: str,
    current_user: User = Depends(get_current_admin)
):
    if not db.delete_testimonial(testimonial_id):
        raise HTTPException(status_code=404, detail="Testimonial not found")
    return {"message": "Testimonial deleted successfully"}

@app.get("/api/admin/stats")
async def get_admin_stats(current_user: User = Depends(get_current_admin)):
    orders = db.get_all_orders()
    cakes = db.get_all_cakes()
    users = db.get_all_users()
    
    total_revenue = sum(order.total for order in orders)
    total_orders = len(orders)
    total_customers = len([u for u in users if u.role == UserRole.CUSTOMER])
    
    orders_by_status = {}
    for order in orders:
        status = order.status.value
        orders_by_status[status] = orders_by_status.get(status, 0) + 1
    
    return {
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "total_customers": total_customers,
        "total_products": len(cakes),
        "orders_by_status": orders_by_status
    }

@app.get("/api/admin/users", response_model=List[UserResponse])
async def get_all_users(current_user: User = Depends(get_current_admin)):
    users = db.get_all_users()
    return [
        UserResponse(
            id=u.id,
            email=u.email,
            first_name=u.first_name,
            last_name=u.last_name,
            role=u.role
        )
        for u in users
    ]
