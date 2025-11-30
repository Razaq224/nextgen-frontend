import React, { useState } from 'react';
import { MessageSquare, Send, Sparkles, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { aiService } from '../services/aiService';
import { useNavigate } from 'react-router-dom';

/**
 * AI Symptom Checker Component
 * 
 * Uses Natural Language Processing (NLP) to analyze patient symptoms
 * and predict possible medical conditions using a custom ML model.
 */
const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setAiResponse(null);
    
    try {
      const response = await aiService.checkSymptoms(symptoms);
      setAiResponse(response);
    } catch (err) {
      console.error('Error checking symptoms:', err);
      setError('Failed to analyze symptoms. Please ensure the AI service is running and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookAppointment = () => {
    if (aiResponse?.suggestedSpecialization) {
      // Navigate to appointments page with specialization filter
      navigate('/patient/appointments', { 
        state: { 
          specialization: aiResponse.suggestedSpecialization,
          symptoms: symptoms 
        } 
      });
    } else {
      navigate('/patient/appointments');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card animate-fade-in">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl shadow-md">
            <Sparkles className="text-purple-600" size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              AI Symptom Checker
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Describe your symptoms in natural language for AI-powered analysis
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Describe your symptoms in detail
              </label>
              <textarea
                className="input min-h-[150px] resize-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                placeholder="e.g., I have been feeling cough, cold, fatigue in limbs, and a slight headache for the past 2 days..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                required
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-1">
                💡 Tip: Be as descriptive as possible. The AI uses Natural Language Processing to understand your symptoms.
              </p>
            </div>

            <button
              type="submit"
              className="btn btn-primary flex items-center gap-2 w-full justify-center h-12 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading || !symptoms.trim()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing Symptoms...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Analyze Symptoms with AI
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl animate-slide-up">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-red-600 mt-0.5" size={20} />
                <div>
                  <h4 className="font-semibold text-red-900 mb-1">Error</h4>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          {aiResponse && (
            <div className="mt-6 p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl shadow-lg animate-slide-up">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="text-green-600" size={24} />
                <h3 className="text-xl font-bold text-gray-900">AI Analysis Results</h3>
              </div>
              
              <div className="space-y-4">
                {/* Confidence Score */}
                {aiResponse.confidence !== undefined && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">Confidence:</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-gradient-to-r from-green-500 to-blue-500 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${Number(aiResponse.confidence).toFixed(1)}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">
                      {Number(aiResponse.confidence).toFixed(1)}%
                    </span>
                  </div>
                )}

                {/* Extracted Symptoms */}
                {aiResponse.extractedSymptoms && aiResponse.extractedSymptoms.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-2">Extracted Symptoms:</p>
                    <div className="flex flex-wrap gap-2">
                      {aiResponse.extractedSymptoms.map((symptom, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
                        >
                          {symptom.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Possible Conditions */}
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">Possible Conditions:</p>
                  <ul className="space-y-2">
                    {aiResponse.possibleConditions.map((condition, index) => (
                      <li 
                        key={index}
                        className="flex items-start gap-2 p-3 bg-white rounded-lg shadow-sm border border-gray-200"
                      >
                        <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </span>
                        <span className="text-sm font-medium text-gray-800">{condition}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommendation */}
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">Recommendation:</p>
                  <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                    <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                      {aiResponse.recommendation}
                    </p>
                  </div>
                </div>

                {/* Book Appointment Button */}
                {aiResponse.suggestedSpecialization && (
                  <button 
                    onClick={handleBookAppointment}
                    className="btn btn-primary w-full mt-4 h-12 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    📅 Book Appointment - {aiResponse.suggestedSpecialization}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-yellow-600 mt-0.5" size={20} />
            <div>
              <p className="text-xs font-semibold text-yellow-900 mb-1">⚠️ Important Disclaimer</p>
              <p className="text-xs text-yellow-800 leading-relaxed">
                This AI tool provides preliminary insights based on symptom analysis and should not replace professional medical consultation. 
                Always consult with a qualified healthcare provider for accurate diagnosis and treatment. 
                In case of emergency, please contact emergency services immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SymptomChecker;


