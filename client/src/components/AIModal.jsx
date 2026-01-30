import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Sparkles, X, Copy, Check, Send, Instagram, ArrowLeft, RefreshCcw } from 'lucide-react';

const AIModal = ({ isOpen, onClose, product }) => {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeType, setActiveType] = useState(""); 

  useEffect(() => {
    if (!isOpen) {
      setContent("");
      setActiveType("");
    }
  }, [isOpen, product?.id]);

  if (!isOpen || !product) return null;

  const generateAI = async (type) => {
    setLoading(true);
    setActiveType(type); 
    setContent("");
    try {
      const { data } = await api.post('/ai/generate', {
        productName: product.name,
        category: product.category,
        price: product.price,
        type: type 
      });
      setContent(data.content);
    } catch (err) {
      alert("AI generation failed. Please check your backend.");
    }
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // WHATSAPP SHARE LOGIC WITH IMAGE CONTEXT
  const shareToWhatsApp = () => {
    // Note: Browser limits prevents auto-attaching Base64 images to WhatsApp links.
    // We send the text and inform the user.
    const url = `https://wa.me/?text=${encodeURIComponent(content)}`;
    window.open(url, '_blank');
  };

  const openInstagram = () => {
    copyToClipboard();
    alert("Caption copied! Opening Instagram...");
    window.open('https://www.instagram.com/', '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl animate-in zoom-in-95 duration-300 relative flex flex-col max-h-[90vh]">
        
        {/* Fixed Header */}
        <div className="p-8 pb-4 flex justify-between items-center relative z-10">
          <div className="flex items-center gap-3">
            {/* BACK BUTTON: Strictly for navigation back to platform selection */}
            {content && !loading && (
              <button 
                onClick={() => setContent("")} 
                className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-all mr-1"
              >
                <ArrowLeft size={20} className="text-gray-500" />
              </button>
            )}
            <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-2.5 rounded-2xl shadow-lg">
              <Sparkles className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-gray-900 leading-none">AI Marketing</h2>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1">{product.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-8 pt-0 custom-scrollbar">
          {!content && !loading ? (
            <div className="space-y-6">
              <p className="text-gray-500 font-medium text-sm">Choose platform to promote <span className="font-bold text-black">{product.name}</span>:</p>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => generateAI('WhatsApp')} 
                  className="group flex flex-col items-center gap-3 p-6 border-2 border-gray-50 rounded-[2.5rem] hover:border-green-500 hover:bg-green-50 transition-all"
                >
                  <div className="bg-green-100 p-4 rounded-2xl text-green-600 group-hover:scale-110 transition-transform">
                    <Send size={28} />
                  </div>
                  <span className="font-black text-[10px] uppercase tracking-widest text-gray-700">WhatsApp</span>
                </button>
                
                <button 
                  onClick={() => generateAI('Instagram')} 
                  className="group flex flex-col items-center gap-3 p-6 border-2 border-gray-50 rounded-[2.5rem] hover:border-pink-500 hover:bg-pink-50 transition-all"
                >
                  <div className="bg-pink-100 p-4 rounded-2xl text-pink-600 group-hover:scale-110 transition-transform">
                    <Instagram size={28} />
                  </div>
                  <span className="font-black text-[10px] uppercase tracking-widest text-gray-700">Instagram</span>
                </button>
              </div>
            </div>
          ) : loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-4">
              <div className="h-12 w-12 rounded-full border-4 border-purple-100 border-t-purple-600 animate-spin"></div>
              <p className="text-purple-600 font-black tracking-[0.3em] uppercase text-[10px]">Gemini is writing...</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-bottom-4">
              {/* Product Image Preview: Help user remember to attach */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-[1.5rem] border border-gray-100">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-gray-200">
                      {product.image ? <img src={product.image} className="w-full h-full object-cover" /> : <Sparkles className="m-auto text-gray-200"/>}
                  </div>
                  <div>
                      <p className="text-[10px] font-black uppercase text-gray-400">Ready to Share</p>
                      <p className="text-xs font-bold text-gray-800">Copy text and attach image below</p>
                  </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 relative">
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed font-bold italic text-sm">
                  "{content}"
                </p>
                <button 
                  onClick={copyToClipboard} 
                  className="absolute -top-3 -right-3 p-3 bg-black text-white shadow-xl rounded-xl hover:scale-110 active:scale-95 transition-all"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                {/* CONDITIONAL BUTTONS: Respective platform only */}
                {activeType === 'WhatsApp' ? (
                  <button 
                    onClick={shareToWhatsApp}
                    className="w-full bg-green-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-green-100 hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Send size={16} /> Share on WhatsApp
                  </button>
                ) : (
                  <button 
                    onClick={openInstagram}
                    className="w-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    <Instagram size={16} /> Copy & Open Instagram
                  </button>
                )}
                
                <button 
                    onClick={() => generateAI(activeType)}
                    className="w-full bg-gray-100 text-gray-500 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                >
                    <RefreshCcw size={16} /> Regenerate {activeType}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 pt-0 text-center">
           <p className="text-[8px] font-black text-gray-300 uppercase tracking-[0.4em]">AI Marketing Engine v1.1</p>
        </div>
      </div>
    </div>
  );
};

export default AIModal;