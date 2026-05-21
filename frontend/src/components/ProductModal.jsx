import React, { useState, useEffect } from 'react';
import '../ProductModal.css';
import { X } from 'lucide-react';

/**
 * ProductModal Component.
 * * Renders a full-screen, responsive overlay modal containing an operational form 
 * to securely modify a specific product's attributes. Manages asynchronous PUT requests 
 * via native Fetch API, handles transactional state transitions, and gracefully parses 
 * multi-dimensional Laravel validation payload exceptions into flattened user logs.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {Object|null} props.product - The selected product data object model instance, or null if unmounted.
 * @param {number} props.product.id - Unique database entry identifier.
 * @param {string} props.product.name - Structural product name.
 * @param {string} props.product.description - Descriptive specifications.
 * @param {number|string} props.product.price - Numeric unit cost or database mapping.
 * @param {number|string} props.product.quantity - Total stock units available.
 * @param {string|null} [props.product.image_url] - Optional source URL linking to a remote graphic resource.
 * @param {Function} props.onClose - Callback function deployed to unmount the modal and shut down the overlay.
 * @param {Function} props.onUpdateSuccess - Callback hook invoked to refresh the master inventory view upon a successful mutation.
 * @returns {React.JSX.Element|null} The rendered React modal overlay element, or null if no selection context exists.
 */

const ProductModal = ({ product, onClose, onUpdateSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        quantity: '',
        image_url: ''
    });
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (product) {
            setFormData({
                name: product.name || '',
                description: product.description || '',
                price: product.price || '',
                quantity: product.quantity || '',
                image_url: product.image_url || ''
            });
            setErrors([]);
        }
    }, [product]);

    /**
     * Captures form fields mutation events to dynamically update localized dictionary data hooks.
     *
     * @param {React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>} e - Input or Textarea change context payload.
     * @returns {void}
     */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    /**
     * Processes form context validation states and triggers an asynchronous RESTful PUT request 
     * using JavaScript native Fetch capabilities toward the remote database persistence layer.
     *
     * @param {React.FormEvent<HTMLFormElement>} e - Programmatic submit event capture.
     * @returns {Promise<void>} Resolves when the endpoint dispatch lifecycle context terminates.
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors([]);

        try {
            const response = await fetch(`http://127.0.0.1:8000/api/products/${product.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                if (onUpdateSuccess) onUpdateSuccess();
                onClose();
            } else if (response.status === 422) {
                const laravelErrors = Object.values(result.errors).flat();
                setErrors(laravelErrors);
            } else {
                setErrors([result.message || 'Ocurrió un error inesperado al procesar la actualización.']);
            }
        } catch (error) {
            console.error("Error de red:", error);
            setErrors(['No se pudo establecer comunicación con el servidor de desarrollo.']);
        } finally {
            setLoading(false);
        }
    };

    return (
        /*Modal Overlay for Product Editing*/
        <div className="modal-overlay">
            <div className="modal-container">
                <div className="modal-header">
                    <h3>Editar Especificaciones</h3>
                    <button className="btn-close-modal" onClick={onClose} disabled={loading}>
                        <X size={20} strokeWidth={2.5} />
                    </button>
                </div>
                
                {/*Modal Body*/}
                <div className="modal-body">
                    {errors.length > 0 && (
                        <div className="modal-error-box">
                            <ul>
                                {errors.map((err, idx) => <li key={idx}>✦ {err}</li>)}
                            </ul>
                        </div>
                    )}

                    {/*Modal Form to Edit Product Details*/}
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="modal-form-group">
                            <label>Nombre del Producto</label>
                            <input 
                                type="text" name="name" 
                                value={formData.name} onChange={handleChange} required 
                            />
                        </div>

                        <div className="modal-form-group">
                            <label>Descripción General</label>
                            <textarea 
                                name="description" rows="3"
                                value={formData.description} onChange={handleChange} required 
                            />
                        </div>

                        <div className="modal-row">
                            <div className="modal-form-group" style={{ flex: 1 }}>
                                <label>Precio Unitario (MXN)</label>
                                <input 
                                    type="text" name="price" 
                                    value={formData.price} onChange={handleChange} required 
                                />
                            </div>
                            <div className="modal-form-group" style={{ flex: 1 }}>
                                <label>Existencias en Almacén</label>
                                <input 
                                    type="text" name="quantity"
                                    value={formData.quantity} onChange={handleChange} required 
                                />
                            </div>
                        </div>

                        <div className="modal-form-group">
                            <label>URL de la Imagen Ilustrativa</label>
                            <input 
                                type="url" name="image_url" 
                                value={formData.image_url} onChange={handleChange} 
                                placeholder="https://ejemplo.com/imagen.jpg"
                            />
                        </div>
                        
                        {/*Modal Actions to Save or Cancel Changes*/}
                        <div className="modal-actions">
                            <button type="button" className="btn-modal-cancel" onClick={onClose} disabled={loading}>
                                Cancelar
                            </button>
                            <button type="submit" className="btn-modal-save" disabled={loading}>
                                {loading ? 'Guardando...' : 'Aplicar Cambios'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;