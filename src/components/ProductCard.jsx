import { MessageCircle } from 'lucide-react';

const whatsappNumber = '917038170065';
const isAvailable = value => ['available', 'in stock'].includes(String(value || '').trim().toLowerCase());

export default function ProductCard({ product }) {
  const price = Number(product.price || 0);
  const formattedPrice = price > 0 ? `₹${price.toLocaleString('en-IN')}` : 'Price on request';
  const message = `Hi Hausly Studio! I'm interested in this frame.\nProduct Code: ${product.product_code}\nName: ${product.name}\nSize: ${product.size}\nMRP: ${formattedPrice}\nPlease share more details.`;
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {product.image_url
          ? <img src={product.image_url} alt={product.name} loading="lazy" />
          : <div className="image-placeholder"><span>HAUSLY</span><small>FRAME COLLECTION</small></div>}
        <span className={`availability ${isAvailable(product.availability) ? 'in-stock' : 'status-neutral'}`}>
          {product.availability || 'Contact for availability'}
        </span>
      </div>
      <div className="product-info">
        <div className="product-code">{product.product_code}</div>
        <h2>{product.name}</h2>
        <p className="product-size">Size: {product.size}</p>
        <div className="product-price-row">
          <span className="price-label">MRP</span>
          <p className="product-price">{formattedPrice}</p>
        </div>
        <a className="whatsapp-button" href={href} target="_blank" rel="noreferrer">
          <MessageCircle size={17} /> Enquire on WhatsApp
        </a>
      </div>
    </article>
  );
}
