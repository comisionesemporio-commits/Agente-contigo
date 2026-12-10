import React, { useState, useEffect } from 'react';
import { ClientPolicy, HealthQuestions, DependentItem } from '../../types';
import {
  X, Edit2, Save, Shield, HeartPulse, Users, Plus, Trash2,
  Building, Lock, AlertTriangle
} from 'lucide-react';
import {
  MONTHS_LIST, formatToUSDate, formatToISODate, calculateAgeFromDBO,
  formatDateToHumanSpanish, getCarrierColorStyle, getPolicyStatusStyle,
  MIGRATORY_STATUS_OPTIONS, SUPPLEMENTAL_COMPANIES_RECOMMENDED
} from '../../services/storage';

interface SellerEditPolicyModalProps {
  isOpen: boolean;
  policy: ClientPolicy | null;
  customCarriers: string[];
  onClose: () => void;
  onSave: (updatedPolicy: ClientPolicy) => void;
}

export const SellerEditPolicyModal: React.FC<SellerEditPolicyModalProps> = ({
  isOpen,
  policy,
  customCarriers,
  onClose,
  onSave
}) => {
  const [tipoPoliza, setTipoPoliza] = useState<'obama' | 'suplementario'>('obama');
  const [companiaSuplementaria, setCompaniaSuplementaria] = useState('');
  const [numPoliza, setNumPoliza] = useState('');
  const [regYear, setRegYear] = useState('2026');

  const [nombre, setNombre] = useState('');
  const [ssn, setSsn] = useState('');
  const [estatusMigratorio, setEstatusMigratorio] = useState('Ciudadano');
  const [dbo, setDbo] = useState('');
  const [edad, setEdad] = useState<number>(0);

  const [carrier, setCarrier] = useState('Oscar');
  const [mesIngreso, setMesIngreso] = useState('Enero');
  const [nombrePlan, setNombrePlan] = useState('');

  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');

  const [ingresoMonto, setIngresoMonto] = useState('');
  const [primaMonto, setPrimaMonto] = useState('');

  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [estadoUSA, setEstadoUSA] = useState('GA');
  const [direccion, setDireccion] = useState('');

  const [bancoNombre, setBancoNombre] = useState('');
  const [bancoTipoCuenta, setBancoTipoCuenta] = useState('Corriente (Checking)');
  const [bancoTitular, setBancoTitular] = useState('');
  const [bancoRouting, setBancoRouting] = useState('');
  const [bancoCuenta, setBancoCuenta] = useState('');

  const [metodoPago, setMetodoPago] = useState('Tarjeta de Crédito');
  const [pagoRealizado, setPagoRealizado] = useState('TRUE');

  const [dependientesList, setDependientesList] = useState<DependentItem[]>([]);
  const [healthQuestions, setHealthQuestions] = useState<HealthQuestions>({
    tabaco: 'no',
    otras: 'no',
    rechazos: 'no',
    embarazo: 'no',
    hosp: 'no',
    cancer: 'no',
    sintomas: 'no',
    cardio: 'no'
  });
  const [notas, setNotas] = useState('');

  const [isDirty, setIsDirty] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  useEffect(() => {
    if (policy && isOpen) {
      const usDbo = formatToUSDate(policy.dbo);
      const calcAge = policy.edad || calculateAgeFromDBO(usDbo);

      let deps: DependentItem[] = [];
      if (Array.isArray(policy.dependientesList) && policy.dependientesList.length > 0) {
        deps = policy.dependientesList.map(d => ({ ...d }));
      } else if (policy.datosDependientes) {
        try {
          const parsed = JSON.parse(policy.datosDependientes);
          if (Array.isArray(parsed)) deps = parsed;
        } catch (_) {}
      }
      if (deps.length === 0 && (policy.numDependientes || 0) > 0) {
        for (let i = 0; i < (policy.numDependientes || 0); i++) {
          deps.push({
            id: `dep_${Date.now()}_${i}`,
            nombre: `Dependiente ${i + 1}`,
            dbo: '',
            ssn: '',
            estatusMigratorio: policy.estatusMigratorio || 'Ciudadano',
            aplica: true,
            parentesco: 'Dependiente'
          });
        }
      }

      setTipoPoliza(policy.tipoPoliza === 'suplementario' ? 'suplementario' : 'obama');
      setCompaniaSuplementaria(policy.companiaSuplementaria || '');
      setNumPoliza(policy.numPoliza || '');
      setRegYear(String(policy.createdYear || '2026'));

      setNombre(policy.nombre || '');
      setSsn(policy.ssn || '');
      setEstatusMigratorio(policy.estatusMigratorio || 'Ciudadano');
      setDbo(usDbo);
      setEdad(calcAge);

      setCarrier(policy.carrier || 'Oscar');
      setMesIngreso(policy.mesIngreso || 'Enero');
      setNombrePlan(policy.nombrePlan || '');

      setPeso(policy.peso || '');
      setAltura(policy.altura || '');

      setIngresoMonto(policy.ingresoMonto ? String(policy.ingresoMonto) : '');
      setPrimaMonto(policy.primaMonto ? String(policy.primaMonto) : '');

      setTelefono(policy.telefono || '');
      setEmail(policy.email || '');
      setEstadoUSA(policy.estadoUSA || 'GA');
      setDireccion(policy.direccion || '');

      setBancoNombre(policy.bancoNombre || '');
      setBancoTipoCuenta(policy.bancoTipoCuenta || 'Corriente (Checking)');
      setBancoTitular(policy.bancoTitular || '');
      setBancoRouting(policy.bancoRouting || '');
      setBancoCuenta(policy.bancoCuenta || '');

      setMetodoPago(policy.metodoPago || 'Tarjeta de Crédito');
      setPagoRealizado(String(policy.pagoRealizado || 'TRUE').toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE');

      setDependientesList(deps);
      setHealthQuestions({
        tabaco: policy.cuestionarioSalud?.tabaco || 'no',
        otras: policy.cuestionarioSalud?.otras || 'no',
        rechazos: policy.cuestionarioSalud?.rechazos || 'no',
        embarazo: policy.cuestionarioSalud?.embarazo || 'no',
        hosp: policy.cuestionarioSalud?.hosp || 'no',
        cancer: policy.cuestionarioSalud?.cancer || 'no',
        sintomas: policy.cuestionarioSalud?.sintomas || 'no',
        cardio: policy.cuestionarioSalud?.cardio || 'no'
      });
      setNotas(policy.notas || '');
      setIsDirty(false);
      setShowExitConfirm(false);
    }
  }, [policy, isOpen]);

  if (!isOpen || !policy) return null;

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  const handleDboChange = (val: string) => {
    markDirty();
    setDbo(val);
    if (!val) {
      setEdad(0);
      return;
    }
    const calcAge = calculateAgeFromDBO(val);
    if (calcAge > 0) {
      setEdad(calcAge);
    }
  };

  const handleHealthRadio = (field: string, val: string) => {
    markDirty();
    setHealthQuestions(prev => ({ ...prev, [field]: val }));
  };

  const addDependent = () => {
    markDirty();
    const newDep: DependentItem = {
      id: `dep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      nombre: '',
      dbo: '',
      ssn: '',
      estatusMigratorio: estatusMigratorio || 'Ciudadano',
      aplica: true,
      parentesco: 'Dependiente'
    };
    setDependientesList(prev => [...prev, newDep]);
  };

  const updateDependent = (index: number, field: keyof DependentItem, value: any) => {
    markDirty();
    setDependientesList(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const removeDependent = (index: number) => {
    markDirty();
    setDependientesList(prev => prev.filter((_, i) => i !== index));
  };

  const activeDepsCount = dependientesList.filter(d => d.aplica !== false).length;
  const statusStyle = getPolicyStatusStyle(policy.estatus);

  const handleCloseAttempt = () => {
    if (isDirty) {
      setShowExitConfirm(true);
    } else {
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    const usDbo = formatToUSDate(dbo);
    const finalAge = edad || calculateAgeFromDBO(usDbo);
    const cleanDeps = dependientesList.map(d => ({
      ...d,
      estatusMigratorio: d.estatusMigratorio || estatusMigratorio || 'Ciudadano'
    }));
    const finalCarrier = carrier.trim() || (tipoPoliza === 'suplementario' ? (companiaSuplementaria || 'ManhattanLife') : 'Oscar');

    const updatedPolicy: ClientPolicy = {
      ...policy,
      // Mantener intactos los campos administrativos que el vendedor no debe alterar
      id: policy.id,
      vendedor: policy.vendedor,
      agente: policy.agente || 'Luis Fernando',
      estatus: policy.estatus || 'Nuevo',
      docStatus: policy.docStatus || 'Subir Documentos',
      ingresoFecha: policy.ingresoFecha,
      createdDate: policy.createdDate,
      commissions: policy.commissions || {},
      // Campos corregidos por el vendedor
      createdYear: regYear || policy.createdYear,
      numPoliza: numPoliza.trim(),
      tipoPoliza,
      companiaSuplementaria: tipoPoliza === 'suplementario' ? (companiaSuplementaria || finalCarrier) : '',
      nombre: nombre.trim(),
      ssn: ssn.trim(),
      estatusMigratorio,
      dbo: usDbo,
      edad: finalAge,
      carrier: finalCarrier,
      mesIngreso,
      nombrePlan: nombrePlan.trim(),
      peso: peso.trim(),
      altura: altura.trim(),
      ingresoMonto: parseFloat(ingresoMonto) || 0,
      primaMonto: parseFloat(primaMonto) || 0,
      telefono: telefono.trim(),
      email: email.trim(),
      estadoUSA: estadoUSA.trim().toUpperCase() || 'GA',
      direccion: direccion.trim(),
      bancoNombre: bancoNombre.trim(),
      bancoTipoCuenta,
      bancoTitular: bancoTitular.trim(),
      bancoRouting: bancoRouting.trim(),
      bancoCuenta: bancoCuenta.trim(),
      metodoPago,
      pagoRealizado,
      cuestionarioSalud: healthQuestions,
      numDependientes: activeDepsCount,
      dependientesList: cleanDeps,
      datosDependientes: JSON.stringify(cleanDeps),
      notas: notas.trim()
    };

    onSave(updatedPolicy);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden my-6 border border-slate-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Edit2 className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-sm font-black truncate">
                Corregir Aplicación: {policy.nombre}
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Modo Corrección
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Actualiza cualquier dato que se haya ingresado con error. Los registros no pueden ser eliminados.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseAttempt}
            className="text-slate-400 hover:text-white transition cursor-pointer p-1.5 rounded-lg hover:bg-slate-800 shrink-0"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto text-xs">
          {/* Row: Read-only Admin Metadata + Year & Policy Number */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-amber-200/80">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase text-amber-900">Estatus Actual:</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1 border ${statusStyle.badgeClass}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dotColor}`}></span>
                  {statusStyle.label}
                </span>
              </div>
              <span className="text-[10px] font-bold text-amber-800 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Estatus, Vendedor y Agente NPN solo los modifica administración
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-black text-amber-900 uppercase mb-1">Vendedor</label>
                <input
                  type="text"
                  readOnly
                  value={policy.vendedor || ''}
                  className="w-full border border-amber-300 rounded-lg px-3 py-2 text-xs font-black bg-amber-100 text-amber-950 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block font-black text-indigo-900 uppercase mb-1">Agente (NPN)</label>
                <input
                  type="text"
                  readOnly
                  value={policy.agente || 'Luis Fernando'}
                  className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-xs font-black bg-indigo-50 text-indigo-950 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block font-black text-amber-900 uppercase mb-1">Año de Registro</label>
                <select
                  value={regYear}
                  onChange={e => { markDirty(); setRegYear(e.target.value); }}
                  className="w-full border border-amber-300 rounded-lg px-3 py-2 text-xs font-black bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                </select>
              </div>
              <div>
                <label className="block font-black text-amber-900 uppercase mb-1">Número Póliza / Doc</label>
                <input
                  type="text"
                  value={numPoliza}
                  onChange={e => { markDirty(); setNumPoliza(e.target.value); }}
                  placeholder="Ej. POL-883921 / ID Marketplace"
                  className="w-full border border-amber-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-bold bg-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Tipo de Póliza */}
          <div className="p-4 bg-gradient-to-r from-blue-50/90 via-indigo-50/70 to-purple-50/90 border-2 border-indigo-200 rounded-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-black text-indigo-950 uppercase text-xs flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-indigo-600" />
                <span>Tipo de Póliza / Cobertura Médica</span>
              </label>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                tipoPoliza === 'suplementario'
                  ? 'bg-purple-100 text-purple-900 border-purple-300'
                  : 'bg-blue-100 text-blue-900 border-blue-300'
              }`}>
                {tipoPoliza === 'suplementario' ? '➕ Plan Suplementario' : '🇺🇸 Plan Obama (ACA)'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { markDirty(); setTipoPoliza('obama'); }}
                className={`p-3 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                  tipoPoliza !== 'suplementario'
                    ? 'bg-blue-600 text-white border-blue-700 shadow-md ring-2 ring-blue-300'
                    : 'bg-white hover:bg-blue-50 text-slate-700 border-slate-300'
                }`}
              >
                <span className="text-2xl shrink-0">🇺🇸</span>
                <div className="min-w-0">
                  <div className="font-black text-xs">Plan Obama (ACA)</div>
                  <div className={`text-[10px] ${tipoPoliza !== 'suplementario' ? 'text-blue-100' : 'text-slate-500'}`}>
                    Seguro de Salud Oficial con Subsidio del Mercado
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { markDirty(); setTipoPoliza('suplementario'); }}
                className={`p-3 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                  tipoPoliza === 'suplementario'
                    ? 'bg-purple-600 text-white border-purple-700 shadow-md ring-2 ring-purple-300'
                    : 'bg-white hover:bg-purple-50 text-slate-700 border-slate-300'
                }`}
              >
                <span className="text-2xl shrink-0">➕</span>
                <div className="min-w-0">
                  <div className="font-black text-xs">Plan Suplementario</div>
                  <div className={`text-[10px] ${tipoPoliza === 'suplementario' ? 'text-purple-100' : 'text-slate-500'}`}>
                    Dental, Visión, Indemnización Hospitalaria, Vida
                  </div>
                </div>
              </button>
            </div>

            {tipoPoliza === 'suplementario' && (
              <div className="pt-2 border-t border-purple-200/80 space-y-1.5">
                <span className="font-black text-purple-950 text-[10px] block uppercase">
                  Compañías Recomendadas para Planes Suplementarios:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {SUPPLEMENTAL_COMPANIES_RECOMMENDED.map(comp => (
                    <button
                      key={comp}
                      type="button"
                      onClick={() => {
                        markDirty();
                        setCarrier(comp);
                        setCompaniaSuplementaria(comp);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black border transition cursor-pointer ${
                        carrier === comp
                          ? 'bg-purple-700 text-white border-purple-800 shadow-2xs'
                          : 'bg-white hover:bg-purple-100 text-purple-900 border-purple-300'
                      }`}
                    >
                      🛡️ {comp}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Datos Personales y Documentación */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
            <h4 className="font-bold uppercase text-[11px] flex items-center text-emerald-700">
              Datos Personales y Documentación
            </h4>

            <div>
              <label className="block font-black text-slate-800 uppercase mb-1">Nombre y Apellido *</label>
              <input
                type="text"
                required
                value={nombre}
                onChange={e => { markDirty(); setNombre(e.target.value); }}
                placeholder="Ej. Roberto Carlos Pérez"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none font-black text-slate-900 bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Social (SSN)</label>
                <input
                  type="text"
                  value={ssn}
                  onChange={e => { markDirty(); setSsn(e.target.value); }}
                  placeholder="XXX-XX-XXXX"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono font-bold text-emerald-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-indigo-900 uppercase mb-1">Estatus Migratorio (Titular)</label>
                <select
                  value={estatusMigratorio}
                  onChange={e => { markDirty(); setEstatusMigratorio(e.target.value); }}
                  className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-xs font-bold text-indigo-950 bg-indigo-50/50 cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {MIGRATORY_STATUS_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                  <span>Fecha de Nacimiento (D.B.O)</span>
                  <span className="text-[10px] text-emerald-700 font-extrabold normal-case">MM/DD/YYYY</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={dbo}
                    onChange={e => handleDboChange(e.target.value)}
                    onBlur={() => {
                      if (dbo.trim()) {
                        const normalized = formatToUSDate(dbo);
                        handleDboChange(normalized);
                      }
                    }}
                    placeholder="MM/DD/YYYY"
                    maxLength={10}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 pr-10 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none font-bold bg-white text-slate-900"
                  />
                  <input
                    type="date"
                    tabIndex={-1}
                    value={formatToISODate(dbo)}
                    onChange={e => {
                      if (e.target.value) {
                        const us = formatToUSDate(e.target.value);
                        handleDboChange(us);
                      }
                    }}
                    className="absolute right-2 w-6 h-6 opacity-60 hover:opacity-100 cursor-pointer border-none bg-transparent"
                    title="Seleccionar en calendario"
                  />
                </div>
                {dbo && (
                  <div className="mt-1 flex items-center justify-between gap-1 text-[11px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    <span className="text-emerald-900 font-medium truncate">
                      📅 {formatDateToHumanSpanish(dbo)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const parts = dbo.split('/');
                        if (parts.length === 3) {
                          const swapped = `${parts[1]}/${parts[0]}/${parts[2]}`;
                          handleDboChange(formatToUSDate(swapped, true));
                        }
                      }}
                      className="text-[10px] text-emerald-800 underline font-bold hover:text-emerald-950 shrink-0 cursor-pointer"
                    >
                      Invertir M/D
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Edad (Cálculo Automático)</label>
                <input
                  type="number"
                  readOnly
                  value={edad || ''}
                  placeholder="Calculado automáticamente..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-black bg-emerald-50 text-emerald-900"
                />
              </div>
            </div>
          </div>

          {/* Compañía & Plan */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700 uppercase">Compañía de Seguros</label>
                  {carrier && (
                    <span className={`px-2 py-0.5 rounded text-[10px] ${getCarrierColorStyle(carrier).badgeClass} flex items-center gap-1`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${getCarrierColorStyle(carrier).dotColor}`}></span>
                      {carrier}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  list="seller-edit-carriers"
                  value={carrier}
                  onChange={e => {
                    markDirty();
                    setCarrier(e.target.value);
                    if (tipoPoliza === 'suplementario') setCompaniaSuplementaria(e.target.value);
                  }}
                  placeholder="Escribe o selecciona..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <datalist id="seller-edit-carriers">
                  {customCarriers.map(car => (
                    <option key={car} value={car} />
                  ))}
                  {SUPPLEMENTAL_COMPANIES_RECOMMENDED.map(car => (
                    <option key={`supp-${car}`} value={car} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Mes Activo (Activo desde)</label>
                <select
                  value={mesIngreso}
                  onChange={e => { markDirty(); setMesIngreso(e.target.value); }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {MONTHS_LIST.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-black text-indigo-900 uppercase mb-1">Nombre del Plan</label>
              <input
                type="text"
                value={nombrePlan}
                onChange={e => { markDirty(); setNombrePlan(e.target.value); }}
                placeholder="Ej. Silver Standard, Gold Bronze Plus..."
                className="w-full border border-indigo-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none font-bold bg-white text-indigo-950"
              />
            </div>
          </div>

          {/* Dependientes */}
          <div className="p-4 bg-purple-50/70 border-2 border-purple-200 rounded-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-200 pb-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-700" />
                <h4 className="font-black text-purple-950 uppercase text-xs">
                  Dependientes de la Póliza
                </h4>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-purple-200 text-purple-950 border border-purple-300">
                  👤 {1 + activeDepsCount} {1 + activeDepsCount === 1 ? 'miembro' : 'miembros'}
                </span>
              </div>
              <button
                type="button"
                onClick={addDependent}
                className="px-3 py-1.5 bg-purple-700 hover:bg-purple-600 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Dependiente</span>
              </button>
            </div>

            {dependientesList.length === 0 ? (
              <div className="p-3 bg-white/80 border border-dashed border-purple-300 rounded-xl text-center text-xs text-purple-800 font-medium">
                No hay dependientes registrados. Puedes agregar uno si faltó en la carga inicial.
              </div>
            ) : (
              <div className="space-y-2.5">
                {dependientesList.map((dep, idx) => (
                  <div key={dep.id || idx} className="p-3 bg-white border border-purple-200 rounded-xl shadow-2xs space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800 border-b border-slate-100 pb-1.5">
                      <span className="flex items-center gap-2 text-purple-950">
                        <span>👤 Dependiente #{idx + 1}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${dep.aplica ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'}`}>
                          {dep.aplica ? '✓ Aplica Cobertura' : '✗ No Aplica'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeDependent(idx)}
                        className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 transition cursor-pointer flex items-center gap-1 text-[11px] font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Quitar</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-0.5">Nombre y Apellido</label>
                        <input
                          type="text"
                          value={dep.nombre || ''}
                          onChange={e => updateDependent(idx, 'nombre', e.target.value)}
                          placeholder="Nombre y apellido"
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-0.5">Fecha Nac. (MM/DD/YYYY)</label>
                        <input
                          type="text"
                          value={dep.dbo || ''}
                          onChange={e => updateDependent(idx, 'dbo', e.target.value)}
                          placeholder="MM/DD/YYYY"
                          maxLength={10}
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold focus:ring-1 focus:ring-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-0.5">Seguro Social (SSN)</label>
                        <input
                          type="text"
                          value={dep.ssn || ''}
                          onChange={e => updateDependent(idx, 'ssn', e.target.value)}
                          placeholder="000-00-0000"
                          className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold focus:ring-1 focus:ring-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-indigo-900 uppercase mb-0.5">Estatus Migratorio</label>
                        <select
                          value={dep.estatusMigratorio || estatusMigratorio || 'Ciudadano'}
                          onChange={e => updateDependent(idx, 'estatusMigratorio', e.target.value)}
                          className="w-full border border-indigo-200 rounded-lg px-2 py-1.5 text-xs font-bold text-indigo-950 bg-indigo-50/50 cursor-pointer"
                        >
                          {MIGRATORY_STATUS_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-0.5">¿Aplica Cobertura?</label>
                        <select
                          value={dep.aplica ? 'true' : 'false'}
                          onChange={e => updateDependent(idx, 'aplica', e.target.value === 'true')}
                          className={`w-full border rounded-lg px-2 py-1.5 text-xs font-black cursor-pointer ${dep.aplica ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-rose-50 text-rose-900 border-rose-300'}`}
                        >
                          <option value="true">🟢 Sí Aplica (Activo)</option>
                          <option value="false">🔴 No Aplica (Inactivo)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Atributos Físicos */}
          <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-teal-900 uppercase mb-1">Peso (Libras o Kg)</label>
              <input
                type="text"
                value={peso}
                onChange={e => { markDirty(); setPeso(e.target.value); }}
                placeholder="Ej. 165 lbs / 75 kg"
                className="w-full border border-teal-300 rounded-lg px-3 py-2 text-xs font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-teal-900 uppercase mb-1">Altura / Estatura</label>
              <input
                type="text"
                value={altura}
                onChange={e => { markDirty(); setAltura(e.target.value); }}
                placeholder="Ej. 5'8&quot; / 1.73 m"
                className="w-full border border-teal-300 rounded-lg px-3 py-2 text-xs font-bold bg-white"
              />
            </div>
          </div>

          {/* Ingresos y Primas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-emerald-50/50 p-3 rounded-xl border border-emerald-200">
            <div>
              <label className="block font-extrabold text-emerald-900 uppercase mb-1">Monto de Ingreso ($)</label>
              <input
                type="number"
                step="0.01"
                value={ingresoMonto}
                onChange={e => { markDirty(); setIngresoMonto(e.target.value); }}
                placeholder="Ej. 2500.00"
                className="w-full border border-emerald-300 rounded-lg px-3 py-2 text-xs font-extrabold bg-white text-emerald-950"
              />
            </div>
            <div>
              <label className="block font-extrabold text-teal-900 uppercase mb-1">Monto de Prima ($)</label>
              <input
                type="number"
                step="0.01"
                value={primaMonto}
                onChange={e => { markDirty(); setPrimaMonto(e.target.value); }}
                placeholder="Ej. 150.00"
                className="w-full border border-teal-300 rounded-lg px-3 py-2 text-xs font-extrabold bg-white text-teal-950"
              />
            </div>
          </div>

          {/* Contacto y Dirección */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <h4 className="font-bold text-slate-800 uppercase text-[11px]">Teléfono, Email, Estado y Dirección</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Teléfono</label>
                <input
                  type="text"
                  value={telefono}
                  onChange={e => { markDirty(); setTelefono(e.target.value); }}
                  placeholder="(000) 000-0000"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => { markDirty(); setEmail(e.target.value); }}
                  placeholder="correo@ejemplo.com"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Estado (EE.UU.)</label>
                <input
                  type="text"
                  value={estadoUSA}
                  onChange={e => { markDirty(); setEstadoUSA(e.target.value); }}
                  placeholder="GA, FL, NJ, TX..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs uppercase font-bold bg-white text-emerald-900"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Dirección Completa</label>
              <input
                type="text"
                value={direccion}
                onChange={e => { markDirty(); setDireccion(e.target.value); }}
                placeholder="Ej. 123 Main St, Apt 4, Atlanta, GA 30301"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white"
              />
            </div>
          </div>

          {/* Datos Bancarios */}
          <div className="p-4 bg-sky-50/70 border border-sky-200 rounded-xl space-y-3">
            <h4 className="font-black text-sky-950 uppercase text-[11px] flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-sky-600" />
              Datos Bancarios del Cliente
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-sky-900 uppercase mb-1">Nombre del Banco</label>
                <input
                  type="text"
                  value={bancoNombre}
                  onChange={e => { markDirty(); setBancoNombre(e.target.value); }}
                  placeholder="Ej. Chase, Bank of America"
                  className="w-full border border-sky-300 rounded-lg px-3 py-2 text-xs bg-white font-semibold"
                />
              </div>
              <div>
                <label className="block font-bold text-sky-900 uppercase mb-1">Tipo de Cuenta</label>
                <select
                  value={bancoTipoCuenta}
                  onChange={e => { markDirty(); setBancoTipoCuenta(e.target.value); }}
                  className="w-full border border-sky-300 rounded-lg px-3 py-2 text-xs bg-white font-semibold"
                >
                  <option value="Corriente (Checking)">Corriente (Checking)</option>
                  <option value="Ahorros (Savings)">Ahorros (Savings)</option>
                  <option value="Comercial (Business)">Comercial (Business)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-sky-900 uppercase mb-1">Titular de la Cuenta</label>
                <input
                  type="text"
                  value={bancoTitular}
                  onChange={e => { markDirty(); setBancoTitular(e.target.value); }}
                  placeholder="Nombre completo del titular"
                  className="w-full border border-sky-300 rounded-lg px-3 py-2 text-xs bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-sky-900 uppercase mb-1">Routing Number (Ruta)</label>
                <input
                  type="text"
                  maxLength={9}
                  value={bancoRouting}
                  onChange={e => { markDirty(); setBancoRouting(e.target.value); }}
                  placeholder="9 dígitos"
                  className="w-full border border-sky-300 rounded-lg px-3 py-2 text-xs font-mono font-bold bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-sky-900 uppercase mb-1">Número de Cuenta</label>
                <input
                  type="text"
                  value={bancoCuenta}
                  onChange={e => { markDirty(); setBancoCuenta(e.target.value); }}
                  placeholder="Número de cuenta bancaria"
                  className="w-full border border-sky-300 rounded-lg px-3 py-2 text-xs font-mono font-bold bg-white"
                />
              </div>
            </div>
          </div>

          {/* Método de Pago y Estatus de Pago */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-indigo-50/60 p-3 rounded-xl border border-indigo-200">
            <div>
              <label className="block font-extrabold text-indigo-900 uppercase mb-1">Método de Pago</label>
              <select
                value={metodoPago}
                onChange={e => { markDirty(); setMetodoPago(e.target.value); }}
                className="w-full border border-indigo-300 rounded-lg px-3 py-2 text-xs font-bold bg-white text-slate-900 cursor-pointer"
              >
                <option value="Tarjeta de Crédito">💳 Tarjeta de Crédito</option>
                <option value="Tarjeta de Débito">💳 Tarjeta de Débito</option>
                <option value="Cuenta Bancaria (ACH)">🏦 Cuenta Bancaria (ACH)</option>
                <option value="Zelle / Efectivo">💵 Zelle / Efectivo</option>
                <option value="Cheque">📄 Cheque</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Pago Realizado (Estatus)</label>
              <select
                value={pagoRealizado}
                onChange={e => { markDirty(); setPagoRealizado(e.target.value); }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold bg-white cursor-pointer"
              >
                <option value="TRUE">🟢 SÍ (Al día / Prima Pagada)</option>
                <option value="FALSE">🔴 NO (Pendiente de Pago)</option>
              </select>
            </div>
          </div>

          {/* Cuestionario de Salud */}
          <div className="p-4 bg-rose-50/70 border-2 border-rose-300/80 rounded-2xl space-y-3">
            <h4 className="font-black text-rose-950 uppercase text-xs flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4 text-rose-600" />
              Cuestionario de Salud Oficial (8 Preguntas)
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-rose-200/80 text-rose-950 font-black">
                    <th className="py-2 px-1">Pregunta</th>
                    <th className="py-2 px-4 text-center w-16">Sí</th>
                    <th className="py-2 px-4 text-center w-16">No</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-100 font-semibold text-slate-800">
                  {[
                    { key: 'tabaco', text: '¿Uso de productos de tabaco?' },
                    { key: 'otras', text: '¿Posee otras pólizas de seguro activas?' },
                    { key: 'rechazos', text: '¿Ha tenido rechazos de seguros previos?' },
                    { key: 'embarazo', text: '¿Embarazo o tratamientos de fertilidad?' },
                    { key: 'hosp', text: '¿Hospitalización en los últimos cinco años?' },
                    { key: 'cancer', text: '¿Diagnóstico de tumores o cáncer?' },
                    { key: 'sintomas', text: '¿Síntomas físicos inexplicables?' },
                    { key: 'cardio', text: '¿Condiciones cardiovasculares?' }
                  ].map(q => (
                    <tr key={q.key}>
                      <td className="py-2 px-1">{q.text}</td>
                      <td className="py-2 px-4 text-center">
                        <input
                          type="radio"
                          name={`seller_edit_${q.key}`}
                          checked={healthQuestions[q.key] === 'si'}
                          onChange={() => handleHealthRadio(q.key, 'si')}
                          className="text-rose-600 focus:ring-rose-500 w-4 h-4 cursor-pointer"
                        />
                      </td>
                      <td className="py-2 px-4 text-center">
                        <input
                          type="radio"
                          name={`seller_edit_${q.key}`}
                          checked={healthQuestions[q.key] !== 'si'}
                          onChange={() => handleHealthRadio(q.key, 'no')}
                          className="text-rose-600 focus:ring-rose-500 w-4 h-4 cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notas */}
          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Nota / Observaciones</label>
            <textarea
              rows={2}
              value={notas}
              onChange={e => { markDirty(); setNotas(e.target.value); }}
              placeholder="Ingresa notas o detalles de la corrección para administración..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
            />
          </div>

          {/* Footer (SIN botón de eliminar) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              Solo edición permitida (no se pueden borrar aplicaciones).
            </span>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={handleCloseAttempt}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow transition flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar Corrección</span>
              </button>
            </div>
          </div>
        </form>

        {/* Confirmación al cerrar con cambios sin guardar */}
        {showExitConfirm && (
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-60 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border-2 border-amber-300 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-3 bg-amber-100 text-amber-700 rounded-xl shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-black text-slate-900">
                    ¿Salir sin guardar los cambios?
                  </h3>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    Hiciste correcciones en esta aplicación que aún no se han guardado.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black transition cursor-pointer"
                >
                  Seguir Editando
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExitConfirm(false);
                    onClose();
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black shadow transition cursor-pointer"
                >
                  Descartar Cambios
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
