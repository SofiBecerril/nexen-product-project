import React from 'react';
import { Package, Edit3 } from 'lucide-react';
import '../ProductCard.css';

/**
 * ProductCard Component.
 * * Renders an operational inventory dashboard card representing a singular product record.
 * Features automated currency localization (MXN format), real-time stock counters, 
 * asynchronous fallback graphics handling for broken URLs, and intuitive mutation hooks.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {Object} props.product - The product data entity model fetched from the backend.
 * @param {number} props.product.id - Unique operational record identifier.
 * @param {string} props.product.name - Unique structural name of the product.
 * @param {string} props.product.description - General descriptive specifications.
 * @param {number} props.product.price - Numeric unit price of the inventory item.
 * @param {number} props.product.quantity - Total integer units available in stock.
 * @param {string|null} [props.product.image_url] - Optional source URL linking to a remote image.
 * @param {Function} props.onEditClick - Callback function dispatched to mount the edition context wrapper modal.
 * @returns {React.JSX.Element} The rendered React presentational card element.
 */
const ProductCard = ({ product, onEditClick }) => {
    const formatPrice = (price) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(price);
    };

    return (
        <div className="product-card">
            {/*Producto Image Wrapper*/}
            <div className="product-card-image-wrapper">
                {product.image_url ? (
                    <img 
                        src={product.image_url} 
                        alt={product.name} 
                        className="product-card-img"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            // If the image fails to load, replace it with a fallback icon
                            e.target.parentElement.innerHTML = '<svg class="lucide-package" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#517399" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>';
                        }}
                    />
                ) : (
                    <Package size={40} strokeWidth={1.2} color="#517399" />
                )}
            </div>

            {/*Card Content*/}
            <div className="product-card-content">
                <h4 className="product-card-title">{product.name}</h4>
                <p className="product-card-description">{product.description}</p>
                
                <div className="product-card-meta">
                    <span className="product-card-price">{formatPrice(product.price)}</span>
                    <span className="product-card-stock">
                        {product.quantity} disponibles
                    </span>
                </div>

                <button 
                    className="btn-edit-card"
                    onClick={() => onEditClick(product)}
                >
                    <Edit3 size={15} strokeWidth={2} />
                    Editar Especificaciones
                </button>
            </div>
        </div>
    );
};

export default ProductCard;