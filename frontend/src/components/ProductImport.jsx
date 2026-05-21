import React, { useState } from 'react';
import '../ProductImport.css';

/**
 * ProductImport Component.
 * * Renders the master data synchronization panel. Manages asynchronous binary file ingestion 
 * (Excel/CSV) via Multi-part FormData, updates transactional loading indicators, monitors localized 
 * networking states, and dynamically prints detailed row-by-row error logs from Laravel's validator.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {Function} [props.onImportSuccess] - Callback hook dispatched immediately upon successful database hydration.
 * @returns {React.JSX.Element} The rendered React business import panel element.
 */
const ProductImport = ({ onImportSuccess }) => {
    const [file, setFile] = useState(null);
    const [errors, setErrors] = useState([]);
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(false);

    /**
     * Monitors input alterations to capture the uploaded binary file instance and resets transactional messages.
     *
     * @param {React.ChangeEvent<HTMLInputElement>} e - The input change event payload.
     * @returns {void}
     */
    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFile(e.target.files[0]);
            setErrors([]);
            setSuccessMessage('');
        }
    };

    /**
     * Prevents default form behavior and dispatches an asynchronous multi-part POST transaction 
     * containing the spreadsheet file to the Laravel ingestion engine.
     *
     * @param {React.FormEvent<HTMLFormElement>} e - The programmatic form submission event context.
     * @returns {Promise<void>} Resolves when the ingestion cycle terminates.
     */
    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        setLoading(true);
        setErrors([]);
        setSuccessMessage('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://127.0.0.1:8000/api/products/import', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (response.ok) {
                setSuccessMessage(data.message || '¡Catálogo maestro sincronizado con éxito!');
                setFile(null);
                if (onImportSuccess) onImportSuccess();
            } else if (response.status === 422) {
                setErrors(data.errors);
            } else {
                alert(data.message || 'Ocurrió un error inesperado.');
            }
        } catch (error) {
            console.error(error);
            alert("Error al conectar con el servidor.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="import-container">
            {/* Banner*/}
            <div className="import-banner">
                <div className="import-inner-banner">
                    <h2>Sincronización de Inventario con Nexen</h2>
                    <p>Actualización Masiva de Datos maestros</p>
                </div>
            </div>

            {/*Body*/}
            <div className="import-body">
                <div className="import-inner-body">
                    <p className="import-instructions">
                        Por favor, cargue únicamente archivos con extensión <strong>Excel (.xlsx, .xls)</strong> o formato <strong>CSV</strong>.
                    </p>
                    
                    {/* Import Form that handles file upload */}
                    <form onSubmit={handleUpload} className="import-form">
                        <label className={`dropzone-label ${file ? 'active' : ''}`}>
                            <input 
                                type="file" 
                                accept=".xlsx, .xls, .csv" 
                                onChange={handleFileChange} 
                                style={{ display: 'none' }} 
                            />
                            <div className="dropzone-icon">{file ? '📂' : '📥'}</div>
                            <span className="dropzone-text">
                                {file ? file.name : 'Seleccionar archivo del dispositivo'}
                            </span>
                            
                        </label>

                        <button 
                            type="submit" 
                            disabled={loading || !file}
                            className={`btn-submit ${loading ? 'loading' : ''}`}
                        >
                            {loading ? 'Procesando sincronización masiva...' : 'Actualizar Base de Datos'}
                        </button>
                    </form>
                    
                    {/* Success Message */}
                    {successMessage && (
                        <div className="alert-success">
                            ✦ {successMessage}
                        </div>
                    )}

                    {/* Error Message */}
                    {errors.length > 0 && (
                        <div className="error-panel">
                            <h5>⚠️ Inconsistencias identificadas en el documento:</h5>
                            <ul className="error-list">
                                {errors.map((error, idx) => (
                                    <li key={idx} className="error-item">{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductImport;