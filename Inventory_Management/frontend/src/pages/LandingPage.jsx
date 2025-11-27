import { Link } from 'react-router-dom';
import { FiCheck, FiShield, FiImage, FiSearch, FiStar } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { getPublicProducts } from '../services/apiService';
import './LandingPage.css';

const LandingPage = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchPublicProducts();
  }, []);

  const fetchPublicProducts = async () => {
    try {
      const response = await getPublicProducts();
      setProducts(response.data.data);
    } catch (error) {
      setProducts([]);
    }
  };

  const features = [
    { icon: <FiCheck />, title: 'Real-time Stock Tracking', desc: 'Monitor inventory levels in real-time' },
    { icon: <FiShield />, title: 'Role-based Access', desc: 'Secure access control for teams' },
    { icon: <FiImage />, title: 'Bulk Image Upload', desc: 'Easily manage product images' },
    { icon: <FiSearch />, title: 'Advanced Search & Filters', desc: 'Find products quickly' }
  ];

  const testimonials = [
    { name: 'Sarah Johnson', role: 'Store Owner', text: 'This system transformed how we manage inventory. Highly recommended!' },
    { name: 'Mike Chen', role: 'Operations Manager', text: 'Easy to use and powerful. Perfect for our business needs.' },
    { name: 'Emily Davis', role: 'Business Owner', text: 'The best inventory management solution we\'ve used. Simple and effective.' },
    { name: 'David Williams', role: 'Retail Manager', text: 'Great features and excellent support. Our team loves it!' }
  ];

  return (
    <div className="landing-page">
      <section className="hero">
        <div className="container">
          <h1>Manage Your Inventory Like a Pro</h1>
          <p className="subtitle">Simple, Fast & Secure Product Management System</p>
          <div className="hero-buttons">
            <Link to="/login" className="btn btn-primary btn-lg">Login as Admin</Link>
            <Link to="/login" className="btn btn-outline btn-lg">Login as Manager</Link>
            <Link to="/dashboard" className="btn btn-outline btn-lg">View Demo Dashboard</Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="section-title">Key Features</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="showcase">
        <div className="container">
          <h2 className="section-title">Sample Products</h2>
          <div className="products-grid">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="product-category">{product.category_name}</p>
                  <p className="product-price">${product.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="testimonials">
        <div className="container">
          <h2 className="section-title">What Our Users Say</h2>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="testimonial-card">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <p className="testimonial-text">"{testimonial.text}"</p>
                <div className="testimonial-author">
                  <strong>{testimonial.name}</strong>
                  <span>{testimonial.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container">
          <h2>Ready to Get Started?</h2>
          <p>Join hundreds of businesses managing their inventory efficiently</p>
          <Link to="/login" className="btn btn-primary btn-lg">Get Started Now</Link>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <p>&copy; 2025 Product Inventory System. All rights reserved.</p>
          <div className="footer-links">
            <a href="#">About</a>
            <a href="#">Contact</a>
            <a href="#">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
