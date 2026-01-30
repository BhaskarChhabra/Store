// import React, { useState } from 'react';
// import api from '../services/api';
// import { Camera, Loader2, Check, X, Edit3, Trash2 } from 'lucide-react';

// const BillScanner = ({ onUpdateComplete }) => {
//   const [loading, setLoading] = useState(false);
//   const [results, setResults] = useState([]); // This will be our editable list
//   const [isOpen, setIsOpen] = useState(false);

//   const handleFileUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     setLoading(true);
//     setIsOpen(true);
//     const formData = new FormData();
//     formData.append('image', file);

//     try {
//       const { data } = await api.post('/products/scan-bill', formData);
//       setResults(data.items); // AI fills the list
//     } catch (err) {
//       alert("AI Scan failed. Please ensure the image is clear.");
//       setIsOpen(false);
//     }
//     setLoading(false);
//   };

//   // Logic to update the list if the owner corrects a number
//   const updateItemField = (index, field, value) => {
//     const updated = [...results];
//     updated[index][field] = value;
//     setResults(updated);
//   };

//   const removeItem = (index) => {
//     setResults(results.filter((_, i) => i !== index));
//   };

//   const confirmInventoryUpdate = async () => {
//     try {
//       setLoading(true);
//       // Calls our "Smart Sync" (Update or Create) logic for each item
//       await Promise.all(results.map(item => 
//         api.put(`/products/update-by-name`, { 
//             name: item.name, 
//             quantity: item.quantity,
//             price: item.price || 0 
//         })
//       ));
//       alert("Inventory Synchronized Successfully!");
//       setIsOpen(false);
//       onUpdateComplete();
//     } catch (err) {
//       alert("Failed to sync items. Ensure product names are valid.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!isOpen) return (
//     <label className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-4 rounded-[1.5rem] font-bold cursor-pointer hover:bg-indigo-700 transition shadow-xl active:scale-95">
//       <Camera size={20} />
//       <span>Scan Bill</span>
//       <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
//     </label>
//   );

//   return (
//     <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[200] flex items-center justify-center p-4 overflow-y-auto">
//       <div className="bg-white w-full max-w-2xl rounded-[3rem] p-8 shadow-2xl animate-in zoom-in-95">
        
//         <header className="flex justify-between items-center mb-6">
//           <div>
//             <h2 className="text-3xl font-black text-gray-900 tracking-tight">AI Verification</h2>
//             <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-1">Review & Correct Data before Sync</p>
//           </div>
//           <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X /></button>
//         </header>

//         {loading ? (
//           <div className="py-20 text-center space-y-4">
//             <Loader2 className="animate-spin mx-auto text-indigo-600" size={60} />
//             <p className="font-black text-gray-400 animate-pulse tracking-tighter">AI IS EXTRACTING DATA...</p>
//           </div>
//         ) : (
//           <div className="space-y-3">
//             <div className="grid grid-cols-12 gap-2 px-4 mb-2">
//               <span className="col-span-7 text-[10px] font-black text-gray-300 uppercase tracking-widest">Product Name</span>
//               <span className="col-span-3 text-[10px] font-black text-gray-300 uppercase tracking-widest">Qty</span>
//               <span className="col-span-2"></span>
//             </div>
            
//             <div className="max-h-[50vh] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
//               {results.map((item, idx) => (
//                 <div key={idx} className="grid grid-cols-12 gap-3 items-center p-3 bg-gray-50 rounded-2xl border border-gray-100 group">
//                   {/* Name Input */}
//                   <div className="col-span-7">
//                     <input 
//                       className="w-full bg-transparent font-bold text-gray-800 outline-none focus:text-indigo-600"
//                       value={item.name}
//                       onChange={(e) => updateItemField(idx, 'name', e.target.value)}
//                     />
//                   </div>
//                   {/* Quantity Input */}
//                   <div className="col-span-3 flex items-center gap-2">
//                     <span className="text-indigo-400 font-black">+</span>
//                     <input 
//                       type="number"
//                       className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1 font-black text-center outline-none focus:border-indigo-600"
//                       value={item.quantity}
//                       onChange={(e) => updateItemField(idx, 'quantity', e.target.value)}
//                     />
//                   </div>
//                   {/* Remove Button */}
//                   <div className="col-span-2 flex justify-end">
//                     <button onClick={() => removeItem(idx)} className="p-2 text-red-300 hover:text-red-500 transition-colors">
//                       <Trash2 size={18} />
//                     </button>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             <div className="mt-10 grid grid-cols-2 gap-4">
//                <button 
//                  onClick={() => setIsOpen(false)} 
//                  className="py-4 rounded-2xl font-black text-gray-400 hover:bg-gray-50 transition-colors uppercase tracking-widest text-xs"
//                >
//                  Discard Scan
//                </button>
//                <button 
//                 onClick={confirmInventoryUpdate}
//                 className="bg-black text-white py-4 rounded-2xl font-black shadow-2xl hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
//                >
//                 <Check size={20} strokeWidth={3} />
//                 Finalize Inventory
//                </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default BillScanner;