'use client';

import React, { useState } from 'react';
import { MATCHES_DATA } from '../src/data/stadiumData';
import { Match, PurchasedTicket, User } from '../src/types/stadium';
import {
  Ticket,
  MapPin,
  CreditCard,
  QrCode,
  LogOut,
  CheckCircle2,
  User as UserIcon,
  Calendar,
  ShieldCheck,
  Armchair,
  ArrowLeft,
  Copy,
} from 'lucide-react';

type Screen = 'login' | 'stadium' | 'checkout' | 'my-tickets';

export default function PalmeirasTicketApp() {
  // Controle de Navegação e Usuário Logado
  const [screen, setScreen] = useState<Screen>('login');
  const [user, setUser] = useState<User | null>(null);

  // Estados do Formulário de Login
  const [loginName, setLoginName] = useState('');
  const [loginCpf, setLoginCpf] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPlan, setLoginPlan] = useState<User['plan']>('Avanti Platina');

  // Estados do Estádio e Compra
  const [matches, setMatches] = useState<Match[]>(MATCHES_DATA);
  const [selectedMatchId, setSelectedMatchId] = useState<string>(MATCHES_DATA[0].id);
  const [selectedSectorId, setSelectedSectorId] = useState<string>(MATCHES_DATA[0].sectors[0].id);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [ticketMode, setTicketMode] = useState<'Inteira' | 'Meia'>('Inteira');

  // Estados do Pagamento Simulado
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'Cartão de Crédito'>('PIX');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [pixCopied, setPixCopied] = useState(false);

  // Carteira de Ingressos do Usuário
  const [myTickets, setMyTickets] = useState<PurchasedTicket[]>([]);

  const currentMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const currentSector =
    currentMatch.sectors.find((s) => s.id === selectedSectorId) || currentMatch.sectors[0];

  // Desconto Sócio Avanti
  const discountMultiplier =
    user?.plan === 'Avanti Platina' ? 0.5 : user?.plan === 'Avanti Ouro' ? 0.75 : 1;
  const modeMultiplier = ticketMode === 'Meia' ? 0.5 : 1;
  const unitPrice = currentSector.price * discountMultiplier * modeMultiplier;
  const totalAmount = unitPrice * selectedSeats.length;

  // --- AÇÕES ---

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginName.trim() || !loginCpf.trim()) return;
    setUser({
      name: loginName.trim(),
      cpf: loginCpf.trim(),
      email: loginEmail.trim() || 'torcedor@palmeiras.com.br',
      plan: loginPlan,
    });
    setScreen('stadium');
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedSeats([]);
    setScreen('login');
  };

  const toggleSeatSelection = (seatCode: string) => {
    if (currentSector.occupiedSeats.includes(seatCode)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatCode) ? prev.filter((s) => s !== seatCode) : [...prev, seatCode]
    );
  };

  const handleSelectSector = (sectorId: string) => {
    setSelectedSectorId(sectorId);
    setSelectedSeats([]);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || selectedSeats.length === 0) return;

    setIsProcessingPayment(true);

    setTimeout(() => {
      // 1. Marca cadeiras como ocupadas no mapa do estádio
      setMatches((prev) =>
        prev.map((match) => {
          if (match.id !== currentMatch.id) return match;
          return {
            ...match,
            sectors: match.sectors.map((sector) =>
              sector.id === currentSector.id
                ? { ...sector, occupiedSeats: [...sector.occupiedSeats, ...selectedSeats] }
                : sector
            ),
          };
        })
      );

      // 2. Gera ingresso no nome e CPF do usuário logado
      const newPurchase: PurchasedTicket = {
        id: String(Date.now()),
        code: `AVANTI-${Math.floor(100000 + Math.random() * 900000)}`,
        ownerName: user.name,
        ownerCpf: user.cpf,
        matchOpponent: currentMatch.opponent,
        matchDate: currentMatch.date,
        matchTime: currentMatch.time,
        sectorName: currentSector.name,
        gate: currentSector.gate,
        seats: [...selectedSeats],
        totalPaid: totalAmount,
        paymentMethod,
        status: 'Confirmado',
      };

      setMyTickets((prev) => [newPurchase, ...prev]);
      setSelectedSeats([]);
      setIsProcessingPayment(false);
      setScreen('my-tickets');
    }, 1200);
  };

  // =========================================================================
  // TELA 1: LOGIN DO TORCEDOR (AVANTI PALESTRA)
  // =========================================================================
  if (screen === 'login' || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#006437] via-[#004425] to-slate-950 p-4">
        <div className="w-full max-w-md rounded-2xl border-t-4 border-[#c5a059] bg-white p-8 shadow-2xl">
          <div className="mb-6 text-center">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/1/10/Palmeiras_logo.svg"
              alt="Escudo Sociedade Esportiva Palmeiras"
              className="mx-auto mb-3 h-20 w-20"
            />
            <h1 className="text-2xl font-extrabold uppercase tracking-wide text-[#006437]">
              Avanti Palestra
            </h1>
            <p className="text-sm text-slate-500">
              Acesse sua conta para reservar cadeiras no Allianz Parque
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-700">
                Nome Completo
              </label>
              <input
                type="text"
                required
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                placeholder="Ex: Lucas Gregorio Santos"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#006437] focus:ring-1 focus:ring-[#006437]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-700">
                CPF (Vinculado ao Ingresso)
              </label>
              <input
                type="text"
                required
                value={loginCpf}
                onChange={(e) => setLoginCpf(e.target.value)}
                placeholder="000.000.000-00"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#006437] focus:ring-1 focus:ring-[#006437]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-700">
                E-mail
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="seuemail@exemplo.com"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#006437] focus:ring-1 focus:ring-[#006437]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-700">
                Categoria Sócio Torcedor
              </label>
              <select
                value={loginPlan}
                onChange={(e) => setLoginPlan(e.target.value as User['plan'])}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#006437]"
              >
                <option value="Avanti Platina">Avanti Platina (50% de desconto)</option>
                <option value="Avanti Ouro">Avanti Ouro (25% de desconto)</option>
                <option value="Torcedor Comum">Torcedor Comum (Valor integral)</option>
              </select>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-lg bg-[#006437] py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#004b29]"
            >
              Entrar no Sistema
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // CABEÇALHO LOGADO (COMUM ÀS TELAS DO SISTEMA)
  // =========================================================================
  const Navbar = () => (
    <header className="border-b border-emerald-900 bg-[#004b29] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
        <div
          onClick={() => setScreen('stadium')}
          className="flex cursor-pointer items-center gap-3"
        >
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/1/10/Palmeiras_logo.svg"
            alt="Palmeiras"
            className="h-10 w-10"
          />
          <div>
            <span className="block text-base font-extrabold uppercase tracking-wide">
              Allianz Parque • Bilheteria
            </span>
            <span className="text-xs text-emerald-200">
              {user.name} • CPF: {user.cpf} ({user.plan})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setScreen('stadium')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              screen === 'stadium' || screen === 'checkout'
                ? 'bg-white text-[#006437]'
                : 'bg-emerald-900/60 text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            <MapPin className="h-4 w-4" />
            Mapa & Ingressos
          </button>

          <button
            onClick={() => setScreen('my-tickets')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              screen === 'my-tickets'
                ? 'bg-white text-[#006437]'
                : 'bg-emerald-900/60 text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            <Ticket className="h-4 w-4" />
            Meus Ingressos
            {myTickets.length > 0 && (
              <span className="rounded-full bg-[#c5a059] px-2 py-0.5 text-xs font-bold text-slate-950">
                {myTickets.length}
              </span>
            )}
          </button>

          <button
            onClick={handleLogout}
            title="Sair"
            className="ml-2 rounded-lg bg-red-950/70 p-2 text-red-200 transition hover:bg-red-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );

  // =========================================================================
  // TELA 2: MAPA DO ESTÁDIO E SELEÇÃO DE CADEIRAS
  // =========================================================================
  if (screen === 'stadium') {
    const totalSeatsInSector = currentSector.rows.length * currentSector.seatsPerRow;
    const freeSeatsCount = totalSeatsInSector - currentSector.occupiedSeats.length;

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <Navbar />

        <main className="mx-auto max-w-7xl px-6 py-8">
          {/* Escolha da Partida */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
              <Calendar className="h-5 w-5" />
              Selecione a Partida:
            </div>
            <div className="flex flex-wrap gap-3">
              {matches.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedMatchId(m.id);
                    setSelectedSectorId(m.sectors[0].id);
                    setSelectedSeats([]);
                  }}
                  className={`rounded-lg border px-4 py-2 text-left text-sm transition ${
                    m.id === currentMatch.id
                      ? 'border-emerald-500 bg-emerald-950 text-white'
                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <div className="font-bold">Palmeiras x {m.opponent}</div>
                  <div className="text-xs opacity-75">
                    {m.date} • {m.time} ({m.competition})
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* COLUNA ESQUERDA: MAPA INTERATIVO DO ESTÁDIO + GRADE DE CADEIRAS */}
            <div className="space-y-6 lg:col-span-8">
              {/* Planta Esquemática do Estádio (Clicável) */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">
                    1. Clique no Setor do Estádio
                  </h2>
                  <span className="text-xs text-slate-400">Allianz Parque • São Paulo</span>
                </div>

                <div className="mx-auto grid max-w-lg grid-cols-3 gap-3 text-center text-xs font-bold">
                  {/* Gol Norte */}
                  <div className="col-span-3">
                    <button
                      onClick={() => handleSelectSector('gol-norte')}
                      className={`w-full rounded-t-3xl border-2 py-4 transition ${
                        currentSector.id === 'gol-norte'
                          ? 'border-[#c5a059] bg-[#006437] text-white shadow-lg'
                          : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500'
                      }`}
                    >
                      GOL NORTE (Portão B)
                      <span className="block text-[11px] font-normal opacity-80">
                        R$ {currentMatch.sectors.find((s) => s.id === 'gol-norte')?.price}
                      </span>
                    </button>
                  </div>

                  {/* Central Oeste */}
                  <button
                    onClick={() => handleSelectSector('central-oeste')}
                    className={`flex flex-col items-center justify-center rounded-l-xl border-2 py-12 transition ${
                      currentSector.id === 'central-oeste'
                        ? 'border-[#c5a059] bg-[#006437] text-white shadow-lg'
                        : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500'
                    }`}
                  >
                    <span>CENTRAL OESTE</span>
                    <span className="mt-1 text-[11px] font-normal opacity-80">
                      R$ {currentMatch.sectors.find((s) => s.id === 'central-oeste')?.price}
                    </span>
                  </button>

                  {/* Gramado */}
                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-emerald-500/40 bg-emerald-900/40 p-3 text-emerald-300">
                    <div className="h-full w-full rounded border border-dashed border-emerald-400/50 flex items-center justify-center">
                      GRAMADO
                    </div>
                  </div>

                  {/* Central Leste */}
                  <button
                    onClick={() => handleSelectSector('central-leste')}
                    className={`flex flex-col items-center justify-center rounded-r-xl border-2 py-12 transition ${
                      currentSector.id === 'central-leste'
                        ? 'border-[#c5a059] bg-[#006437] text-white shadow-lg'
                        : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500'
                    }`}
                  >
                    <span>CENTRAL LESTE</span>
                    <span className="mt-1 text-[11px] font-normal opacity-80">
                      R$ {currentMatch.sectors.find((s) => s.id === 'central-leste')?.price}
                    </span>
                  </button>

                  {/* Gol Sul */}
                  <div className="col-span-3">
                    <button
                      onClick={() => handleSelectSector('gol-sul')}
                      className={`w-full rounded-b-3xl border-2 py-4 transition ${
                        currentSector.id === 'gol-sul'
                          ? 'border-[#c5a059] bg-[#006437] text-white shadow-lg'
                          : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500'
                      }`}
                    >
                      GOL SUL (Portão C)
                      <span className="block text-[11px] font-normal opacity-80">
                        R$ {currentMatch.sectors.find((s) => s.id === 'gol-sul')?.price}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Mapa de Cadeiras do Setor Escolhido */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      2. Escolha suas Cadeiras — {currentSector.name}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {freeSeatsCount} assentos disponíveis neste bloco • Acesso via{' '}
                      {currentSector.gate}
                    </p>
                  </div>

                  {/* Legenda */}
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded bg-slate-800 border border-slate-600" />
                      Livre
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded bg-emerald-500" />
                      Selecionada
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded bg-red-900/70" />
                      Ocupada
                    </span>
                  </div>
                </div>

                {/* Indicador de visão do campo */}
                <div className="mb-6 rounded bg-emerald-950/70 py-1.5 text-center text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  ▲ Visão do Gramado ▲
                </div>

                {/* Grade de Assentos */}
                <div className="space-y-3 overflow-x-auto pb-2">
                  {currentSector.rows.map((row) => (
                    <div key={row} className="flex items-center justify-center gap-2">
                      <span className="w-6 text-xs font-bold text-slate-400">{row}</span>
                      <div className="flex gap-1.5">
                        {Array.from({ length: currentSector.seatsPerRow }, (_, idx) => {
                          const seatNum = idx + 1;
                          const seatCode = `${row}${seatNum}`;
                          const isOccupied = currentSector.occupiedSeats.includes(seatCode);
                          const isSelected = selectedSeats.includes(seatCode);

                          return (
                            <button
                              key={seatCode}
                              type="button"
                              disabled={isOccupied}
                              onClick={() => toggleSeatSelection(seatCode)}
                              title={
                                isOccupied
                                  ? `Cadeira ${seatCode} (Indisponível)`
                                  : `Cadeira ${seatCode}`
                              }
                              className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold transition ${
                                isOccupied
                                  ? 'cursor-not-allowed bg-red-950/80 text-red-700'
                                  : isSelected
                                  ? 'scale-105 bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                                  : 'border border-slate-700 bg-slate-800 text-slate-200 hover:border-emerald-400'
                              }`}
                            >
                              {seatNum}
                            </button>
                          );
                        })}
                      </div>
                      <span className="w-6 text-right text-xs font-bold text-slate-400">{row}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* COLUNA DIREITA: RESUMO DO PEDIDO */}
            <div className="lg:col-span-4">
              <div className="sticky top-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
                  <Armchair className="h-5 w-5 text-emerald-400" />
                  Resumo da Reserva
                </h3>

                <div className="space-y-3 border-b border-slate-800 pb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Jogo:</span>
                    <span className="font-semibold text-white">
                      Palmeiras x {currentMatch.opponent}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Setor / Portão:</span>
                    <span className="font-semibold text-emerald-400">
                      {currentSector.name} ({currentSector.gate})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Titular (CPF):</span>
                    <span className="font-mono text-xs text-slate-200">{user.cpf}</span>
                  </div>
                </div>

                {/* Tipo de Ingresso */}
                <div className="my-4">
                  <span className="mb-2 block text-xs font-semibold text-slate-400">
                    Tipo de Entrada:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Inteira', 'Meia'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTicketMode(mode)}
                        className={`rounded-lg border py-2 text-xs font-bold transition ${
                          ticketMode === mode
                            ? 'border-emerald-500 bg-emerald-600/20 text-emerald-300'
                            : 'border-slate-700 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cadeiras Selecionadas */}
                <div className="mb-4">
                  <span className="mb-2 block text-xs font-semibold text-slate-400">
                    Cadeiras Selecionadas ({selectedSeats.length}):
                  </span>
                  {selectedSeats.length === 0 ? (
                    <p className="rounded-lg bg-slate-950 p-3 text-xs text-slate-500">
                      Clique nas cadeiras livres no mapa ao lado para adicionar.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSeats.map((seat) => (
                        <span
                          key={seat}
                          className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white"
                        >
                          {seat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Total */}
                <div className="mb-5 rounded-xl bg-slate-950 p-4">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Valor unitário ({user.plan}):</span>
                    <span>R$ {unitPrice.toFixed(2)}</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-slate-300">Total a Pagar:</span>
                    <span className="text-2xl font-extrabold text-emerald-400">
                      R$ {totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  disabled={selectedSeats.length === 0}
                  onClick={() => setScreen('checkout')}
                  className="w-full rounded-xl bg-[#006437] py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                >
                  Ir para Pagamento
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // TELA 3: SIMULAÇÃO DE PAGAMENTO (CHECKOUT PIX / CARTÃO)
  // =========================================================================
  if (screen === 'checkout') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <Navbar />

        <main className="mx-auto max-w-3xl px-6 py-8">
          <button
            onClick={() => setScreen('stadium')}
            className="mb-6 flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para escolha de cadeiras
          </button>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
            <h1 className="mb-1 text-2xl font-bold text-white">Finalizar Compra</h1>
            <p className="mb-6 text-sm text-slate-400">
              Os ingressos serão emitidos automaticamente no CPF <strong>{user.cpf}</strong>.
            </p>

            {/* Resumo Rápido */}
            <div className="mb-6 rounded-xl border border-emerald-900/60 bg-emerald-950/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase text-emerald-400">
                    Palmeiras x {currentMatch.opponent} • {currentMatch.date}
                  </span>
                  <div className="text-sm text-white">
                    {currentSector.name} ({currentSector.gate}) — Cadeiras:{' '}
                    <strong>{selectedSeats.join(', ')}</strong>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">Total</span>
                  <div className="text-xl font-extrabold text-white">
                    R$ {totalAmount.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Seleção do Método de Pagamento */}
            <div className="mb-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('PIX')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-3.5 text-sm font-bold transition ${
                  paymentMethod === 'PIX'
                    ? 'border-emerald-500 bg-emerald-600/20 text-emerald-300'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                <QrCode className="h-5 w-5" />
                PIX (Aprovação Imediata)
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Cartão de Crédito')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-3.5 text-sm font-bold transition ${
                  paymentMethod === 'Cartão de Crédito'
                    ? 'border-emerald-500 bg-emerald-600/20 text-emerald-300'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                <CreditCard className="h-5 w-5" />
                Cartão de Crédito
              </button>
            </div>

            <form onSubmit={handleConfirmPayment}>
              {paymentMethod === 'PIX' ? (
                <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950 p-6 text-center">
                  <div className="mx-auto mb-3 flex h-36 w-36 items-center justify-center rounded-xl bg-white p-2 text-slate-950">
                    <QrCode className="h-28 w-28" />
                  </div>
                  <p className="mb-3 text-xs text-slate-400">
                    Escaneie o QR Code acima ou copie o código PIX abaixo:
                  </p>
                  <div className="mx-auto flex max-w-md items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                    <input
                      readOnly
                      value="00020126580014BR.GOV.BCB.PIX0136palmeiras-allianz-bilheteria"
                      className="w-full bg-transparent font-mono text-xs text-slate-300 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setPixCopied(true)}
                      className="flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {pixCopied ? 'Copiado!' : 'Copiar'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mb-6 space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Número do Cartão</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="0000 0000 0000 0000"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Nome Impresso</label>
                    <input
                      type="text"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder={user.name.toUpperCase()}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">Validade</label>
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/AA"
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">CVV</label>
                      <input
                        type="text"
                        required
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="123"
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessingPayment}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-emerald-500 disabled:opacity-60"
              >
                <CheckCircle2 className="h-5 w-5" />
                {isProcessingPayment
                  ? 'Validando Pagamento...'
                  : `Confirmar Pagamento • R$ ${totalAmount.toFixed(2)}`}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // TELA 4: MEUS INGRESSOS (CARTEIRA DO TORCEDOR)
  // =========================================================================
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Meus Ingressos</h1>
            <p className="text-sm text-slate-400">
              Ingressos vinculados ao titular <strong>{user.name}</strong> (CPF: {user.cpf})
            </p>
          </div>

          <button
            onClick={() => setScreen('stadium')}
            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
          >
            + Comprar Novo Ingresso
          </button>
        </div>

        {myTickets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-12 text-center">
            <Ticket className="mx-auto mb-3 h-12 w-12 text-slate-600" />
            <h3 className="text-lg font-semibold text-slate-300">
              Você ainda não possui ingressos ativos
            </h3>
            <p className="mb-6 text-sm text-slate-500">
              Acesse o mapa do estádio para escolher seu setor e garantir sua cadeira.
            </p>
            <button
              onClick={() => setScreen('stadium')}
              className="rounded-lg bg-[#006437] px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Abrir Mapa do Estádio
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {myTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="overflow-hidden rounded-2xl border border-emerald-800/70 bg-slate-900 shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#006437] px-6 py-3 text-white">
                  <div className="flex items-center gap-2 font-bold">
                    <ShieldCheck className="h-5 w-5 text-[#c5a059]" />
                    <span>Palmeiras x {ticket.matchOpponent}</span>
                  </div>
                  <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold">
                    {ticket.status} • {ticket.code}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12">
                  <div className="space-y-3 sm:col-span-8">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="block text-xs text-slate-400">Data e Horário</span>
                        <strong className="text-white">
                          {ticket.matchDate} às {ticket.matchTime}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-xs text-slate-400">Setor & Acesso</span>
                        <strong className="text-emerald-400">
                          {ticket.sectorName} • {ticket.gate}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-xs text-slate-400">Cadeiras Reservadas</span>
                        <strong className="text-white">{ticket.seats.join(', ')}</strong>
                      </div>
                      <div>
                        <span className="block text-xs text-slate-400">Pagamento</span>
                        <strong className="text-slate-200">
                          {ticket.paymentMethod} (R$ {ticket.totalPaid.toFixed(2)})
                        </strong>
                      </div>
                    </div>

                    <div className="border-t border-slate-800 pt-3 text-xs text-slate-400">
                      <UserIcon className="mr-1 inline h-3.5 w-3.5 text-emerald-400" />
                      Titular: <strong className="text-slate-200">{ticket.ownerName}</strong> | CPF:{' '}
                      <strong className="text-slate-200">{ticket.ownerCpf}</strong>
                    </div>
                  </div>

                  {/* QR Code de Entrada na Catraca */}
                  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950 p-4 text-center sm:col-span-4">
                    <div className="mb-2 rounded-lg bg-white p-2 text-slate-950">
                      <QrCode className="h-20 w-20" />
                    </div>
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      {ticket.code}
                    </span>
                    <span className="mt-1 text-[11px] text-slate-500">
                      Apresente na catraca do {ticket.gate}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}