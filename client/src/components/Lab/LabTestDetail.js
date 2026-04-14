import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LabTestDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [test, setTest] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [results, setResults] = useState('');
    const [files, setFiles] = useState([]);

    useEffect(() => { fetchTest(); }, []);

    const fetchTest = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`labtests/single/${id}`);
            setTest(res.data);
        } catch (err) {
            console.error(err);
            setError('Failed to load test');
        } finally { setLoading(false); }
    };

    const submitResults = async () => {
        try {
            await axios.put(`labtests/${id}`, { results });
            fetchTest();
            // if files selected, upload them
            if (files && files.length > 0) {
                const form = new FormData();
                for (let i = 0; i < files.length; i++) form.append('attachments', files[i]);
                await axios.post(`labtests/${id}/attachments`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
                setFiles([]);
                fetchTest();
            }
        } catch (err) {
            console.error(err);
            setError('Failed to save results');
        }
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <div className="alert alert-error">{error}</div>;
    if (!test) return null;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h2>Lab Test Details</h2>
                <p><strong>ID:</strong> {test._id}</p>
                <p><strong>Patient:</strong> {test.patientId?.name || 'N/A'}</p>
                <p><strong>Type:</strong> {test.testType}</p>
                <p><strong>Cost:</strong> ₹{test.cost?.toFixed(2) || '0.00'}</p>
                <p><strong>Status:</strong> {test.status}</p>

                {test.results?.resultText && (
                    <div>
                        <h4>Results</h4>
                        <pre>{test.results.resultText}</pre>
                        <p><em>Completed: {test.results.completedAt ? new Date(test.results.completedAt).toLocaleString() : ''}</em></p>
                        {test.results?.attachments && test.results.attachments.length > 0 && (
                            <div>
                                <h5>Attachments</h5>
                                <ul>
                                    {test.results.attachments.map((a, idx) => (
                                        <li key={idx}><a href={a} target="_blank" rel="noopener noreferrer">{a.split('/').pop()}</a></li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {['doctor', 'admin'].includes(user.role) && (
                    <div style={{ marginTop: '1rem' }}>
                        <h4>Enter Results</h4>
                        <textarea className="form-control" value={results} onChange={e => setResults(e.target.value)} />
                        <div style={{ marginTop: '0.5rem' }}>
                            <label>Attach files (optional)</label>
                            <input type="file" multiple onChange={e => setFiles(Array.from(e.target.files))} />
                        </div>
                        <div style={{ marginTop: '0.5rem' }}>
                            <button className="btn btn-primary" onClick={submitResults}>Save Results & Upload</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LabTestDetail;
