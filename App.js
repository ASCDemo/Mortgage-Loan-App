import React, { useState, useEffect } from 'react';
import { Home, User, FileText, CheckCircle, Clock, XCircle } from 'lucide-react';

const MortgageLoanApp = () => {
  const [view, setView] = useState('borrower');
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    propertyAddress: '',
    propertyValue: '',
    loanAmount: '',
    employmentStatus: '',
    annualIncome: '',
    creditScore: ''
  });

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const result = await window.storage.list('loan:');
      if (result && result.keys) {
        const apps = await Promise.all(
          result.keys.map(async (key) => {
            try {
              const data = await window.storage.get(key);
              return data ? JSON.parse(data.value) : null;
            } catch {
              return null;
            }
          })
        );
        setApplications(apps.filter(app => app !== null));
      }
    } catch (error) {
      console.log('No existing applications');
      setApplications([]);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone ||
        !formData.propertyAddress || !formData.propertyValue || !formData.loanAmount ||
        !formData.employmentStatus || !formData.annualIncome || !formData.creditScore) {
      alert('Please fill in all required fields');
      return;
    }

    const newApplication = {
      id: `APP${Date.now()}`,
      ...formData,
      status: 'Submitted',
      submittedDate: new Date().toLocaleDateString(),
      lastUpdated: new Date().toLocaleString()
    };

    try {
      await window.storage.set(`loan:${newApplication.id}`, JSON.stringify(newApplication));
      await loadApplications();
      setShowForm(false);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        propertyAddress: '',
        propertyValue: '',
        loanAmount: '',
        employmentStatus: '',
        annualIncome: '',
        creditScore: ''
      });
    } catch (error) {
      console.error('Error saving application:', error);
      alert('Failed to submit application. Please try again.');
    }
  };

  const updateStatus = async (appId, newStatus) => {
    try {
      const result = await window.storage.get(`loan:${appId}`);
      if (result) {
        const app = JSON.parse(result.value);
        app.status = newStatus;
        app.lastUpdated = new Date().toLocaleString();
        await window.storage.set(`loan:${appId}`, JSON.stringify(app));
        await loadApplications();
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Submitted': return <Clock className="w-5 h-5 text-blue-500" />;
      case 'Under Review': return <FileText className="w-5 h-5 text-yellow-500" />;
      case 'Approved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'Rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Submitted': return 'bg-blue-100 text-blue-800';
      case 'Under Review': return 'bg-yellow-100 text-yellow-800';
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Home className="w-8 h-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-800">Mortgage Loan Portal</h1>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setView('borrower')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  view === 'borrower'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <User className="w-4 h-4 inline mr-2" />
                Borrower
              </button>
              <button
                onClick={() => setView('officer')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  view === 'officer'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <FileText className="w-4 h-4 inline mr-2" />
                Loan Officer
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {view === 'borrower' && (
          <div>
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome, Borrower</h2>
              <p className="text-gray-600 mb-4">Apply for a mortgage loan or track your existing applications.</p>
              {!showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition"
                >
                  New Application
                </button>
              )}
            </div>

            {showForm && (
              <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Mortgage Loan Application</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Property Address</label>
                      <input
                        type="text"
                        name="propertyAddress"
                        value={formData.propertyAddress}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Property Value ($)</label>
                      <input
                        type="number"
                        name="propertyValue"
                        value={formData.propertyValue}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount ($)</label>
                      <input
                        type="number"
                        name="loanAmount"
                        value={formData.loanAmount}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Employment Status</label>
                      <select
                        name="employmentStatus"
                        value={formData.employmentStatus}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        <option value="">Select</option>
                        <option value="Employed">Employed</option>
                        <option value="Self-Employed">Self-Employed</option>
                        <option value="Retired">Retired</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Annual Income ($)</label>
                      <input
                        type="number"
                        name="annualIncome"
                        value={formData.annualIncome}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Credit Score</label>
                      <input
                        type="number"
                        name="creditScore"
                        value={formData.creditScore}
                        onChange={handleInputChange}
                        min="300"
                        max="850"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={handleSubmit}
                      className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
                    >
                      Submit Application
                    </button>
                    <button
                      onClick={() => setShowForm(false)}
                      className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-400 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">My Applications</h3>
              {applications.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No applications yet. Start by creating a new application.</p>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div key={app.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-800">{app.firstName} {app.lastName}</h4>
                          <p className="text-sm text-gray-600">{app.id}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(app.status)}
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status)}`}>
                            {app.status}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                        <p>Property: {app.propertyAddress}</p>
                        <p>Loan Amount: ${parseInt(app.loanAmount).toLocaleString()}</p>
                        <p>Submitted: {app.submittedDate}</p>
                        <p>Last Updated: {app.lastUpdated}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'officer' && (
          <div>
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Loan Officer Dashboard</h2>
              <p className="text-gray-600">Review and manage mortgage loan applications.</p>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">All Applications</h3>
              {applications.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No applications to review.</p>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div key={app.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-800">{app.firstName} {app.lastName}</h4>
                          <p className="text-sm text-gray-600">{app.id} • {app.email}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(app.status)}
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status)}`}>
                            {app.status}
                          </span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4 text-sm">
                        <div>
                          <p className="text-gray-500">Property Address</p>
                          <p className="font-medium text-gray-800">{app.propertyAddress}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Property Value</p>
                          <p className="font-medium text-gray-800">${parseInt(app.propertyValue).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Loan Amount</p>
                          <p className="font-medium text-gray-800">${parseInt(app.loanAmount).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Employment</p>
                          <p className="font-medium text-gray-800">{app.employmentStatus}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Annual Income</p>
                          <p className="font-medium text-gray-800">${parseInt(app.annualIncome).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Credit Score</p>
                          <p className="font-medium text-gray-800">{app.creditScore}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Submitted</p>
                          <p className="font-medium text-gray-800">{app.submittedDate}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Last Updated</p>
                          <p className="font-medium text-gray-800">{app.lastUpdated}</p>
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Update Application Status:</p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => updateStatus(app.id, 'Submitted')}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm font-medium"
                          >
                            Submitted
                          </button>
                          <button
                            onClick={() => updateStatus(app.id, 'Under Review')}
                            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition text-sm font-medium"
                          >
                            Under Review
                          </button>
                          <button
                            onClick={() => updateStatus(app.id, 'Approved')}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm font-medium"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateStatus(app.id, 'Rejected')}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm font-medium"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MortgageLoanApp;
