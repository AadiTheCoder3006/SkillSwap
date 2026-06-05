const { useState, useEffect } = React;
const { BrowserRouter: Router, Routes, Route, Link, useLocation } = ReactRouterDOM;

// --- Icons (Inline SVGs) ---
const IconSearch = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
const IconBell = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
const IconMapPin = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;
const IconHome = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
const IconGrid = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
const IconCart = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>;
const IconClock = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const IconUser = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const IconPlus = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const IconMinus = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const IconTrash = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>;
const IconRupee = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12"></path><path d="M6 8h12"></path><path d="M6 13h8.5l-8.5 8"></path><path d="M6 13h3c3.314 0 6-2.686 6-6"></path></svg>;
const IconTrending = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>;
const IconPackage = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;

// --- Components ---
const Header = () => {
  return (
    <header style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '16px', position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="container flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>FarmFresh</h1>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/farmer" style={{ fontSize: '0.875rem', textDecoration: 'underline' }}>Farmer Mode</Link>
            <IconBell />
          </div>
        </div>
        <div className="flex items-center gap-2" style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px 12px', borderRadius: '8px' }}>
          <IconMapPin />
          <span style={{ fontSize: '0.875rem' }}>Delivering to: Mumbai 400001</span>
        </div>
        <div className="flex items-center" style={{ backgroundColor: 'white', borderRadius: '8px', padding: '8px 12px' }}>
          <span style={{ color: 'var(--text-secondary)' }}><IconSearch /></span>
          <input type="text" placeholder="Search for fresh vegetables, fruits..." style={{ border: 'none', outline: 'none', width: '100%', marginLeft: '8px', fontFamily: 'inherit', color: 'var(--text-primary)' }} />
        </div>
      </div>
    </header>
  );
};

const Navigation = () => {
  const location = useLocation();
  const navItems = [
    { path: '/', icon: IconHome, label: 'Home' },
    { path: '/categories', icon: IconGrid, label: 'Categories' },
    { path: '/cart', icon: IconCart, label: 'Cart' },
    { path: '/orders', icon: IconClock, label: 'Orders' },
    { path: '/profile', icon: IconUser, label: 'Profile' },
  ];

  return (
    <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: 'var(--bg-color)', boxShadow: '0 -2px 10px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-around', padding: '12px 0', zIndex: 100 }}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <Link key={item.path} to={item.path} className="flex flex-col items-center gap-2" style={{ color: isActive ? 'var(--primary)' : 'var(--text-secondary)' }}>
            <Icon />
            <span style={{ fontSize: '0.75rem', fontWeight: isActive ? '600' : '400' }}>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  );
};

const ProductCard = ({ id, name, price, unit, image, farmer, organic }) => (
  <div className="card" style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
    {organic && <span style={{ position: 'absolute', top: '8px', left: '8px', backgroundColor: 'var(--primary)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold', zIndex: 1 }}>Organic</span>}
    <Link to={`/product/${id}`} style={{ height: '140px', backgroundColor: '#f0f0f0', overflow: 'hidden', display: 'block' }}>
      <img src={image} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </Link>
    <div style={{ padding: '12px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <Link to={`/product/${id}`}>
          <h3 style={{ fontSize: '1rem', margin: '0 0 4px 0', color: 'var(--text-primary)' }}>{name}</h3>
        </Link>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0 0 8px 0' }}>By {farmer}</p>
      </div>
      <div className="flex justify-between items-center mt-2">
        <div>
          <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>₹{price}</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>/{unit}</span>
        </div>
        <button className="btn btn-primary" style={{ padding: '6px', borderRadius: '50%' }}>
          <IconPlus />
        </button>
      </div>
    </div>
  </div>
);

const Home = () => {
  const categories = [ { name: 'Vegetables', icon: '🥬' }, { name: 'Fruits', icon: '🍎' }, { name: 'Dairy', icon: '🥛' }, { name: 'Grains', icon: '🌾' } ];
  const products = [
    { id: 1, name: 'Fresh Tomatoes', price: 40, unit: 'kg', farmer: 'Ramesh Patel', organic: true, image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400' },
    { id: 2, name: 'Organic Potatoes', price: 30, unit: 'kg', farmer: 'Suresh Kumar', organic: false, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400' },
    { id: 3, name: 'Farm Milk', price: 60, unit: 'litre', farmer: 'Anil Dairy', organic: true, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400' },
    { id: 4, name: 'Green Spinach', price: 20, unit: 'bunch', farmer: 'Ramesh Patel', organic: true, image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400' },
  ];
  return (
    <div className="flex flex-col gap-4">
      <div style={{ backgroundColor: 'var(--secondary)', padding: '24px', borderRadius: '12px', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '150px' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Support Local Farmers</h2>
        <p style={{ fontSize: '1rem', opacity: 0.9 }}>Get 20% off on your first fresh produce order!</p>
      </div>
      <section>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Categories</h2>
        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
          {categories.map((cat) => (
            <div key={cat.name} className="flex flex-col items-center gap-2" style={{ minWidth: '80px' }}>
              <div style={{ width: '64px', height: '64px', backgroundColor: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>{cat.icon}</div>
              <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{cat.name}</span>
            </div>
          ))}
        </div>
      </section>
      <section>
        <div className="flex justify-between items-center" style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.25rem' }}>Recommended for you</h2>
          <span style={{ color: 'var(--primary)', fontSize: '0.875rem', fontWeight: '600' }}>See All</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '16px' }}>
          {products.map((product) => <ProductCard key={product.id} {...product} />)}
        </div>
      </section>
    </div>
  );
};

const CartCheckout = () => {
  const cartItems = [
    { id: 1, name: 'Fresh Tomatoes', price: 40, quantity: 2, image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400' },
    { id: 3, name: 'Farm Milk', price: 60, quantity: 1, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400' }
  ];
  const total = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  return (
    <div className="flex flex-col gap-4">
      <h2 style={{ fontSize: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>Your Cart</h2>
      <div className="flex flex-col gap-4">
        {cartItems.map((item) => (
          <div key={item.id} className="card" style={{ display: 'flex', padding: '12px', gap: '16px' }}>
            <img src={item.image} alt={item.name} style={{ width: '80px', height: '80px', borderRadius: '8px', objectFit: 'cover' }} />
            <div className="flex flex-col justify-between flex-1">
              <div className="flex justify-between">
                <h3 style={{ fontSize: '1rem' }}>{item.name}</h3>
                <button style={{ background: 'none', border: 'none', color: '#f44336', cursor: 'pointer' }}><IconTrash /></button>
              </div>
              <div className="flex justify-between items-center">
                <span style={{ fontWeight: 'bold' }}>₹{item.price * item.quantity}</span>
                <div className="flex items-center gap-2">
                  <button className="btn" style={{ padding: '4px', backgroundColor: 'var(--bg-secondary)' }}><IconMinus /></button>
                  <span>{item.quantity}</span>
                  <button className="btn" style={{ padding: '4px', backgroundColor: 'var(--bg-secondary)' }}><IconPlus /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: '16px', marginTop: '16px' }}>
        <h3 style={{ marginBottom: '16px' }}>Bill Details</h3>
        <div className="flex justify-between" style={{ marginBottom: '8px' }}><span className="text-secondary">Subtotal</span><span>₹{total}</span></div>
        <div className="flex justify-between" style={{ marginBottom: '8px' }}><span className="text-secondary">Delivery Fee</span><span>₹20</span></div>
        <div className="flex justify-between" style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed var(--border-color)', fontWeight: 'bold', fontSize: '1.2rem' }}><span>Total To Pay</span><span>₹{total + 20}</span></div>
      </div>
      <button className="btn btn-primary" style={{ width: '100%', padding: '16px', fontSize: '1.1rem', marginTop: '16px' }}>Proceed to Checkout</button>
    </div>
  );
};

const ProductDetails = () => <div className="card" style={{ padding: '24px' }}><h3>Product Details</h3><p>Placeholder content.</p></div>;
const Orders = () => <div className="card" style={{ padding: '24px' }}><h3>Your Orders</h3><p>No past orders found.</p></div>;
const Profile = () => <div className="card" style={{ padding: '24px' }}><h3>Priya Shah</h3><p>priya@example.com</p></div>;

const FarmerDashboard = () => (
  <div className="flex flex-col gap-4">
    <h2 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Farmer Dashboard</h2>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ color: 'var(--primary)' }}><IconRupee /></div>
        <span className="text-secondary">Monthly Earnings</span>
        <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>₹12,450</span>
      </div>
      <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ color: 'var(--secondary)' }}><IconTrending /></div>
        <span className="text-secondary">Orders Pending</span>
        <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>8</span>
      </div>
    </div>
    <div className="card" style={{ padding: '16px', marginTop: '16px' }}>
      <div className="flex justify-between items-center" style={{ marginBottom: '16px' }}>
        <h3>Recent Orders</h3>
        <span style={{ color: 'var(--primary)', fontSize: '0.875rem' }}>View All</span>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center" style={{ paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
          <div><p style={{ fontWeight: 'bold' }}>Order #4092</p><p className="text-secondary" style={{ fontSize: '0.875rem' }}>2kg Tomatoes, 1kg Onions</p></div>
          <span style={{ backgroundColor: '#FFF3E0', color: '#E65100', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>Pending</span>
        </div>
        <div className="flex justify-between items-center">
          <div><p style={{ fontWeight: 'bold' }}>Order #4091</p><p className="text-secondary" style={{ fontSize: '0.875rem' }}>5L Milk</p></div>
          <span style={{ backgroundColor: '#E8F5E9', color: '#2E7D32', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>Delivered</span>
        </div>
      </div>
    </div>
    <Link to="/farmer/products" className="btn btn-outline" style={{ width: '100%', marginTop: '16px', padding: '16px', display: 'flex', gap: '8px', textDecoration: 'none', justifyContent: 'center' }}>
      <IconPackage /> Manage Products
    </Link>
  </div>
);

const ProductManagement = () => (
  <div className="flex flex-col gap-4">
    <div className="flex justify-between items-center" style={{ marginBottom: '16px' }}>
      <h2 style={{ fontSize: '1.5rem' }}>My Products</h2>
      <button className="btn btn-primary" style={{ display: 'flex', gap: '4px', padding: '8px 16px', alignItems: 'center' }}>
        <IconPlus /> Add New
      </button>
    </div>
    <div className="card" style={{ display: 'flex', padding: '12px', gap: '16px', alignItems: 'center' }}>
      <img src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400" alt="Tomatoes" style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
      <div className="flex-1">
        <h3 style={{ fontSize: '1rem' }}>Fresh Tomatoes</h3>
        <p className="text-secondary" style={{ fontSize: '0.875rem' }}>₹40 / kg • 50 kg in stock</p>
      </div>
      <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.875rem' }}>Edit</button>
    </div>
  </div>
);

const App = () => (
  <Router>
    <div className="app-container" style={{ paddingBottom: '70px', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <main className="container" style={{ flex: 1, padding: '24px 16px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<CartCheckout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/farmer" element={<FarmerDashboard />} />
          <Route path="/farmer/products" element={<ProductManagement />} />
        </Routes>
      </main>
      <Navigation />
    </div>
  </Router>
);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
