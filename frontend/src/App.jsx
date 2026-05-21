import React, { useEffect, useState } from 'react';
import ProductImport from './components/ProductImport';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import './App.css';

/**
 * App Root Component.
 * * Serves as the central state orchestrator and gateway module for the Nexen Inventory System.
 * Manages operational data flows by synchronizing real-time catalog tracking states, 
 * loading animations, and modal rendering contexts across presentational modules.
 *
 * @component
 * @returns {React.JSX.Element} The rendered React core application tree layout.
 */
function App() {
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState(null);

    /**
     * Executes an asynchronous GET request toward the Laravel REST API endpoint 
     * to poll and refresh the master operational database inventory state collection.
     *
     * @async
     * @function fetchProducts
     * @returns {Promise<void>} Resolves when the local state hook has been successfully rehydrated.
     */
    const fetchProducts = async () => {
        setLoadingProducts(true);
        try {
            const res = await fetch('http://127.0.0.1:8000/api/products');
            const responseData = await res.json();
            
            if (responseData.status === 'success' && Array.isArray(responseData.data)) {
                setProducts(responseData.data);
            } else {
                setProducts([]);
            }
        } catch (err) {
            console.error("Error al conectar con el endpoint de Laravel:", err);
            setProducts([]);
        } finally {
            setLoadingProducts(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    /**
     * Intercepts individual selection vectors to lock the targeted row model inside the edit modal context.
     *
     * @param {Object} product - The current data entity record selected.
     * @returns {void}
     */
    const handleEditClick = (product) => {
        setSelectedProduct(product);
    };

    /**
     * Purgues the active focus entity state, resulting in an automated unmounting sequence for the overlay modal.
     *
     * @returns {void}
     */
    const handleCloseModal = () => {
        setSelectedProduct(null);
    };

    return (
        <div className="app-container">
            <div className="app-header-section">
                <h1 className="main-title">Inventario Nexen</h1>
                <p className="main-subtitle">Panel de Control & Sistema Maestro</p>
            </div>
            
            <ProductImport onImportSuccess={fetchProducts} />

            <div className="content-wrapper">
                <div className="productos-grid">
                    {loadingProducts ? (
                        <p style={{ gridColumn: '1 / -1', color: '#517399' }}>Consultando base de datos maestra...</p>
                    ) : products.length > 0 ? (
                        products.map(product => (
                            <ProductCard 
                                key={product.id} 
                                product={product} 
                                onEditClick={handleEditClick}
                            />
                        ))
                    ) : (
                        <p style={{ gridColumn: '1 / -1', color: '#517399', opacity: 0.7 }}>
                            No hay productos registrados en el inventario. Sube un archivo Excel o CSV para comenzar.
                        </p>
                    )}
                </div>
            </div>

            {selectedProduct && (
                <ProductModal 
                    product={selectedProduct} 
                    onClose={handleCloseModal} 
                    onUpdateSuccess={fetchProducts}
                />
            )}
        </div>
    );
}

export default App;