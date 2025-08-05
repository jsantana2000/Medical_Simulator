import React, { useState, useEffect } from 'react';
import { AlertTriangle, User, Droplets, Pill, Bell, Send, CheckCircle } from 'lucide-react';

const MedicalInfusionSimulator = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [patients, setPatients] = useState([
    { id: 1, name: 'Patient A', hydration: true, antibiotic: false, alarm: false },
    { id: 2, name: 'Patient B', hydration: false, antibiotic: true, alarm: false },
    { id: 3, name: 'Patient C', hydration: false, antibiotic: false, alarm: false }
  ]);
  
  const [activeInfusions, setActiveInfusions] = useState({});
  const [alarmActive, setAlarmActive] = useState(false);
  const [alarmMessage, setAlarmMessage] = useState('');
  const [pumpStatus, setPumpStatus] = useState('idle'); // idle, running, alarm
  const [ivBagLevel, setIvBagLevel] = useState(100);
  const [infusionRate, setInfusionRate] = useState(0);

  // Simulate IV bag depletion when infusions are active
  useEffect(() => {
    const interval = setInterval(() => {
      const activeCount = Object.values(activeInfusions).filter(Boolean).length;
      if (activeCount > 0 && ivBagLevel > 0) {
        setIvBagLevel(prev => Math.max(0, prev - activeCount * 0.5));
        setInfusionRate(activeCount * 25);
        setPumpStatus('running');
      } else if (activeCount === 0) {
        setInfusionRate(0);
        setPumpStatus('idle');
      }
      
      // Trigger alarm when IV bag is low
      if (ivBagLevel < 20 && activeCount > 0) {
        setAlarmActive(true);
        setAlarmMessage('IV Bag Low - Replace Required');
        setPumpStatus('alarm');
      }
    }, 100);

    return () => clearInterval(interval);
  }, [activeInfusions, ivBagLevel]);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const togglePatientTreatment = (patientId, treatmentType) => {
    setPatients(prev => 
      prev.map(patient => 
        patient.id === patientId 
          ? { ...patient, [treatmentType]: !patient[treatmentType] }
          : patient
      )
    );
    
    // Update active infusions
    const key = `${patientId}-${treatmentType}`;
    setActiveInfusions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const triggerHighPriorityAlarm = (patientId) => {
    setPatients(prev => 
      prev.map(patient => 
        patient.id === patientId 
          ? { ...patient, alarm: true }
          : patient
      )
    );
    setAlarmActive(true);
    setAlarmMessage(`High Priority Alarm - Patient ${String.fromCharCode(64 + patientId)}`);
    setPumpStatus('alarm');
  };

  const sendOrder = () => {
    alert('Order sent to pharmacy system');
  };

  const respondToAlarm = () => {
    setAlarmActive(false);
    setAlarmMessage('');
    setPatients(prev => prev.map(patient => ({ ...patient, alarm: false })));
    if (ivBagLevel > 20) {
      setPumpStatus(Object.values(activeInfusions).some(Boolean) ? 'running' : 'idle');
    }
  };

  const refillIVBag = () => {
    setIvBagLevel(100);
    setAlarmActive(false);
    setAlarmMessage('');
    setPumpStatus(Object.values(activeInfusions).some(Boolean) ? 'running' : 'idle');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-center">Medical Infusion System</h2>
          <button 
            onClick={handleLogin}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Clinician Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-screen">
          
          {/* System View */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h1 className="text-3xl font-bold text-center mb-6 border-b-2 pb-4">System View</h1>
            
            {/* Clinician Login Status */}
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <User className="text-green-600" />
                <span className="font-semibold text-green-800">Clinician Logged In</span>
              </div>
            </div>

            {/* Patients Section */}
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-4 border-b pb-2">Patients</h2>
              <div className="space-y-3">
                {patients.map(patient => (
                  <div key={patient.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium">Patient {String.fromCharCode(64 + patient.id)}</span>
                      {patient.alarm && (
                        <AlertTriangle className="text-red-500 animate-pulse" size={20} />
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={patient.hydration}
                          onChange={() => togglePatientTreatment(patient.id, 'hydration')}
                          className="rounded"
                        />
                        <Droplets size={16} className="text-blue-500" />
                        Hydration Infusion
                      </label>
                      
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={patient.antibiotic}
                          onChange={() => togglePatientTreatment(patient.id, 'antibiotic')}
                          className="rounded"
                        />
                        <Pill size={16} className="text-green-500" />
                        Antibiotic Infusion
                      </label>
                      
                      <button 
                        onClick={() => triggerHighPriorityAlarm(patient.id)}
                        className="col-span-2 mt-2 bg-red-500 text-white py-1 px-3 rounded text-xs hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                      >
                        <Bell size={14} />
                        Trigger High-Priority Alarm
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Orders & Alerts */}
            <div>
              <h2 className="text-xl font-semibold mb-4 border-b pb-2">Orders & Alerts</h2>
              <div className="space-y-3">
                <button 
                  onClick={sendOrder}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  Send Order
                </button>
                
                <button 
                  onClick={respondToAlarm}
                  disabled={!alarmActive}
                  className={`w-full py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                    alarmActive 
                      ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse' 
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle size={18} />
                  Respond to Alarm
                </button>
              </div>
            </div>
          </div>

          {/* Real-World Simulation View */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h1 className="text-3xl font-bold text-center mb-6 border-b-2 pb-4">Real-World Simulation View</h1>
            
            <div className="space-y-6">
              {/* Medical Equipment Layout */}
              <div className="relative bg-gray-50 p-6 rounded-lg min-h-96">
                
                {/* Patient Wristband */}
                <div className="absolute top-4 right-4 bg-white border-2 border-gray-300 rounded p-2 text-xs">
                  <div className="text-center font-semibold mb-1">Patient Wristband</div>
                  <div className="w-12 h-12 bg-gray-200 flex items-center justify-center text-xs">
                    QR Code
                  </div>
                </div>

                {/* IV Bag */}
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-white border-2 border-gray-400 rounded-lg w-20 h-32 relative overflow-hidden">
                    <div className="text-xs text-center p-1 border-b">IV Bag</div>
                    <div className="relative h-24">
                      <div 
                        className="absolute bottom-0 left-0 right-0 bg-blue-300 transition-all duration-300"
                        style={{ height: `${ivBagLevel}%` }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                        {Math.round(ivBagLevel)}%
                      </div>
                    </div>
                  </div>
                  {/* IV Line */}
                  <div className="w-1 bg-gray-400 h-16 mx-auto"></div>
                </div>

                {/* Infusion Pump */}
                <div className="absolute bottom-20 left-8 bg-gray-200 border-2 border-gray-400 rounded-lg w-24 h-20">
                  <div className="text-xs text-center p-1 border-b">Infusion Pump</div>
                  <div className="flex flex-col items-center justify-center h-12 text-xs">
                    <div className={`w-2 h-2 rounded-full mb-1 ${
                      pumpStatus === 'running' ? 'bg-green-500' : 
                      pumpStatus === 'alarm' ? 'bg-red-500 animate-pulse' : 'bg-gray-400'
                    }`}></div>
                    <div>{infusionRate} ml/h</div>
                  </div>
                </div>

                {/* Pump Connection Line */}
                <div className="absolute bottom-36 left-20 w-1 bg-gray-400 h-8"></div>
                <div className="absolute bottom-36 left-20 w-16 h-1 bg-gray-400"></div>

                {/* Patient Monitor */}
                <div className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-black rounded-lg w-32 h-24 p-2">
                  <div className="text-green-400 text-xs text-center mb-2">Patient Monitor</div>
                  <div className="space-y-1 text-green-400 text-xs">
                    <div>HR: 72 bpm</div>
                    <div>BP: 120/80</div>
                    <div>SpO2: 98%</div>
                  </div>
                </div>

                {/* Alarm Display */}
                <div className="absolute bottom-4 right-4">
                  <div className={`border-2 rounded-lg p-3 w-32 h-16 ${
                    alarmActive ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'
                  }`}>
                    <div className="text-xs font-semibold text-center">
                      {alarmActive ? (
                        <div className="text-red-600 animate-pulse">
                          <Bell size={16} className="mx-auto mb-1" />
                          ALARM
                        </div>
                      ) : (
                        <div className="text-gray-500">No Alarms</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status Indicators */}
                <div className="absolute top-1/2 right-8 transform translate-y-1/2 space-y-2">
                  {Object.entries(activeInfusions).map(([key, active]) => {
                    if (!active) return null;
                    const [patientId, treatment] = key.split('-');
                    return (
                      <div key={key} className="bg-green-100 border border-green-300 rounded p-2 text-xs">
                        <div className="font-semibold">Active Infusion</div>
                        <div>Patient {String.fromCharCode(64 + parseInt(patientId))}</div>
                        <div className="capitalize">{treatment}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* System Status */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">System Status</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Pump Status:</span>
                    <span className={`ml-2 capitalize ${
                      pumpStatus === 'running' ? 'text-green-600' : 
                      pumpStatus === 'alarm' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {pumpStatus}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Active Infusions:</span>
                    <span className="ml-2 text-blue-600">
                      {Object.values(activeInfusions).filter(Boolean).length}
                    </span>
                  </div>
                  <div className="col-span-2">
                    {alarmMessage && (
                      <div className="text-red-600 font-medium animate-pulse">
                        {alarmMessage}
                      </div>
                    )}
                  </div>
                </div>
                
                {ivBagLevel < 30 && (
                  <button 
                    onClick={refillIVBag}
                    className="mt-3 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors text-sm"
                  >
                    Refill IV Bag
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalInfusionSimulator;