import { useEffect, useMemo, useState } from 'react';
import {
  AREAS,
  CURSOS_EXEMPLO,
  EDICOES,
  areaMaisValiosa,
  avaliarOpcao,
  avaliarPlanoB,
  avaliarTodos,
  edicoesVencedoras,
  formatarNota,
  ganhoPorArea,
  gerarDesafio,
  limitarNota,
  limitarPeso,
  mediaSimples,
  melhorEdicaoPlanoB,
  montarEstrategia,
  nivelPorPontos,
  pontosDoPalpite,
  type AreaId,
  type Edicao,
} from './lib/engine';
import { carregarEstado, estadoPadrao, limparEstado, salvarEstado, type EstadoSalvo } from './lib/storage';

const ABAS = ['Simulador', 'Desafio', 'Plano B', 'Regras e fontes'] as const;
type Aba = (typeof ABAS)[number];

const ROTULO_PERFIL: Record<string, string> = {
  sonho: 'Opção de sonho',
  disputa: 'Disputa real',
  segura: 'Rede de segurança',
  abaixo: 'Bem abaixo da referência',
};

export default function App() {
  const [aba, setAba] = useState<Aba>('Simulador');
  useEffect(() => { document.title = `${aba}: Sisu Tres Notas`; }, [aba]);
  const [estado, setEstado] = useState<EstadoSalvo>(() => carregarEstado());
  const [cursoAberto, setCursoAberto] = useState<string>(CURSOS_EXEMPLO[0].id);
  const [semente, setSemente] = useState(20270115);
  const [palpite, setPalpite] = useState<Edicao | null>(null);
  const [rendaSM, setRendaSM] = useState(1.2);
  const [escolaPublica, setEscolaPublica] = useState(true);

  useEffect(() => {
    salvarEstado(estado);
  }, [estado]);

  const cursosComPesos = useMemo(
    () =>
      CURSOS_EXEMPLO.map((curso) => ({
        ...curso,
        pesos: estado.pesosPorCurso[curso.id] ?? curso.pesos,
      })),
    [estado.pesosPorCurso],
  );

  const resultados = useMemo(
    () => avaliarTodos(estado.notas, cursosComPesos),
    [estado.notas, cursosComPesos],
  );
  const vencedoras = edicoesVencedoras(resultados);

  const curso1 = cursosComPesos.find((c) => c.id === estado.opcao1) ?? cursosComPesos[0];
  const curso2 = cursosComPesos.find((c) => c.id === estado.opcao2) ?? cursosComPesos[1];
  const estrategia = montarEstrategia(
    avaliarOpcao(estado.notas, curso1, estado.referencias[curso1.id] ?? 0),
    avaliarOpcao(estado.notas, curso2, estado.referencias[curso2.id] ?? 0),
  );

  const desafio = useMemo(() => gerarDesafio(semente), [semente]);
  const edicaoPlanoB = melhorEdicaoPlanoB(estado.notas);
  const planoB = avaliarPlanoB({
    mediaSimples: mediaSimples(estado.notas[edicaoPlanoB]),
    notaRedacao: estado.notas[edicaoPlanoB].redacao,
    rendaPorPessoaSM: rendaSM,
    escolaPublicaOuBolsista: escolaPublica,
  });

  const [avisoNota, setAvisoNota] = useState('');
  function mudarNota(edicao: Edicao, area: AreaId, valor: string) {
    const numero = Number(valor);
    setAvisoNota(
      valor !== '' && (numero > 1000 || numero < 0)
        ? `Nota fora da faixa do Enem (0 a 1000): ajustamos ${valor} para ${limitarNota(numero)}. Confira o boletim.`
        : '',
    );
    setEstado((atual) => ({
      ...atual,
      notas: {
        ...atual.notas,
        [edicao]: { ...atual.notas[edicao], [area]: limitarNota(valor === '' ? 0 : Number(valor)) },
      },
    }));
  }

  function mudarPeso(cursoId: string, area: AreaId, valor: string) {
    setEstado((atual) => ({
      ...atual,
      pesosPorCurso: {
        ...atual.pesosPorCurso,
        [cursoId]: {
          ...atual.pesosPorCurso[cursoId],
          [area]: limitarPeso(valor === '' ? 0 : Number(valor)),
        },
      },
    }));
  }

  function mudarReferencia(cursoId: string, valor: string) {
    setEstado((atual) => ({
      ...atual,
      referencias: { ...atual.referencias, [cursoId]: limitarNota(Number(valor) || 0) },
    }));
  }

  function responderDesafio(edicao: Edicao) {
    if (palpite !== null) return;
    setPalpite(edicao);
    const acertou = edicao === desafio.resposta;
    setEstado((atual) => ({
      ...atual,
      pontos: atual.pontos + pontosDoPalpite(acertou, desafio.vantagem),
      acertos: atual.acertos + (acertou ? 1 : 0),
      tentativas: atual.tentativas + 1,
    }));
  }

  function proximoDesafio() {
    setPalpite(null);
    setSemente((s) => s + 7919);
  }

  function reiniciar() {
    limparEstado();
    setEstado(estadoPadrao());
    setPalpite(null);
  }

  const cursoDetalhe = cursosComPesos.find((c) => c.id === cursoAberto) ?? cursosComPesos[0];
  const resultadoDetalhe = resultados.find((r) => r.cursoId === cursoDetalhe.id) ?? resultados[0];
  const ganho = ganhoPorArea(cursoDetalhe.pesos);
  const areaTop = areaMaisValiosa(cursoDetalhe.pesos);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <header className="pt-10 pb-6 text-center">
        <p className="text-xs font-bold tracking-[0.3em] text-azulgiz-300 uppercase">
          Sisu 2027 · Enem 2024 + 2025 + 2026
        </p>
        <h1 className="font-display mt-3 text-5xl font-black text-giz-50 sm:text-6xl">
          Sisu <span className="bg-marca-400 px-2 text-quadro-950">Três Notas</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-giz-100/90">
          O Sisu 2027 aceita três edições do Enem e usa, em cada curso, a edição que rende a maior
          média ponderada. A mesma edição pode vencer num curso e perder no outro, descubra onde
          cada uma das suas notas rende mais, monte a estratégia das 2 opções e deixe o plano B
          pronto. Tudo no seu aparelho, sem conta.
        </p>
        <p className="mt-3 text-sm text-marca-300">
          {vencedoras.length > 1
            ? `Com as notas atuais, ${vencedoras.length} edições diferentes vencem dependendo do curso: ${vencedoras.join(', ')}.`
            : `Com as notas atuais, a edição de ${vencedoras[0]} vence em todos os cursos de exemplo.`}
        </p>
      </header>

      <nav role="tablist" aria-label="Seções do jogo" className="flex flex-wrap justify-center gap-2">
        {ABAS.map((nome) => (
          <button
            key={nome}
            type="button"
            role="tab"
            aria-selected={aba === nome}
            onClick={() => setAba(nome)}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
              aba === nome
                ? 'border-marca-400 bg-marca-400 text-quadro-950'
                : 'border-quadro-700 bg-quadro-900 text-giz-100 hover:border-azulgiz-400'
            }`}
          >
            {nome}
          </button>
        ))}
      </nav>

      {aba === 'Simulador' && (
        <main className="mt-8 space-y-8">
          <section aria-labelledby="titulo-notas" className="rounded-3xl border border-quadro-700 bg-quadro-900/80 p-5 sm:p-7">
            <h2 id="titulo-notas" className="font-display text-2xl font-bold">
              1 · Suas três notas
            </h2>
            <p className="mt-1 text-sm text-giz-100/80">
              Começamos com uma candidata fictícia de exemplo. Troque pelos seus boletins do Enem
              2024, 2025 e 2026, as médias recalculam na hora. Nada sai do aparelho.
            </p>
            {avisoNota && (
              <p role="alert" className="mt-3 rounded-xl border border-coral-400 bg-coral-600/20 px-4 py-3 text-sm font-semibold text-giz-50">
                {avisoNota}
              </p>
            )}
            {EDICOES.every((e) => AREAS.every((a) => estado.notas[e][a.id] === 0)) && (
              <p role="status" className="mt-3 rounded-xl border border-dashed border-azulgiz-400 px-4 py-3 text-sm text-giz-100">
                Nenhuma nota preenchida ainda: digite as notas dos seus três boletins acima e a
                comparação por curso aparece na hora.
              </p>
            )}
            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="p-2 text-left text-azulgiz-300">Área</th>
                    {EDICOES.map((edicao) => (
                      <th key={edicao} scope="col" className="p-2 text-center text-azulgiz-300">
                        Enem {edicao}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {AREAS.map((area) => (
                    <tr key={area.id} className="border-t border-quadro-700/60">
                      <th scope="row" className="p-2 text-left font-semibold">
                        {area.nome} <span className="text-giz-200/60">({area.sigla})</span>
                      </th>
                      {EDICOES.map((edicao) => (
                        <td key={edicao} className="p-2 text-center">
                          <input
                            type="number"
                            inputMode="decimal"
                            min={0}
                            max={1000}
                            aria-label={`Nota de ${area.nome} no Enem ${edicao}`}
                            value={estado.notas[edicao][area.id]}
                            onChange={(e) => mudarNota(edicao, area.id, e.target.value)}
                            className="w-16 rounded-lg border border-quadro-700 bg-quadro-950 px-1 py-1.5 text-center font-mono text-giz-50 sm:w-24 sm:px-2"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t border-quadro-700">
                    <th scope="row" className="p-2 text-left font-semibold">Média simples</th>
                    {EDICOES.map((edicao) => (
                      <td key={edicao} className="p-2 text-center font-mono font-bold text-marca-300">
                        {formatarNota(mediaSimples(estado.notas[edicao]))}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="titulo-cursos" className="rounded-3xl border border-quadro-700 bg-quadro-900/80 p-5 sm:p-7">
            <h2 id="titulo-cursos" className="font-display text-2xl font-bold">
              2 · Qual edição vence em cada curso?
            </h2>
            <p className="mt-1 text-sm text-giz-100/80">
              Cursos e pesos de <strong>exemplo</strong> para treino, os pesos reais de cada
              instituição estão no termo de adesão do Sisu. Clique num curso para editar os pesos
              e ver a sensibilidade.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {cursosComPesos.map((curso) => {
                const r = resultados.find((x) => x.cursoId === curso.id) ?? resultados[0];
                return (
                  <article
                    key={curso.id}
                    className={`rounded-2xl border p-4 ${
                      cursoAberto === curso.id
                        ? 'border-marca-400 bg-quadro-800'
                        : 'border-quadro-700 bg-quadro-950/60'
                    }`}
                  >
                    <h3 className="font-display text-lg font-bold">{curso.nome}</h3>
                    <p className="text-xs tracking-wide text-azulgiz-300 uppercase">{curso.area}</p>
                    <ul className="mt-3 space-y-1.5 text-sm">
                      {r.porEdicao.map((item) => (
                        <li
                          key={item.edicao}
                          className={`flex items-center justify-between rounded-lg px-2 py-1 font-mono ${
                            item.edicao === r.melhorEdicao && !r.empate
                              ? 'bg-marca-400 font-bold text-quadro-950'
                              : 'text-giz-100/85'
                          }`}
                        >
                          <span>
                            Enem {item.edicao}
                            {item.edicao === r.melhorEdicao && !r.empate ? ' · vence' : ''}
                          </span>
                          <span>{formatarNota(item.media)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-sm text-giz-100/85">
                      {r.empate
                        ? 'Empate técnico entre edições neste curso.'
                        : `A edição de ${r.melhorEdicao} ganha por ${formatarNota(r.vantagem)} pontos da segunda colocada.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setCursoAberto(curso.id)}
                      className="mt-3 rounded-full border border-azulgiz-400 px-3 py-1.5 text-sm font-bold text-azulgiz-300 hover:bg-azulgiz-400 hover:text-quadro-950"
                    >
                      Editar pesos de {curso.nome}
                    </button>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl border border-dashed border-azulgiz-400/60 p-4 sm:p-5">
              <h3 className="font-display text-xl font-bold">
                Pesos de {cursoDetalhe.nome} <span className="text-sm font-normal text-azulgiz-300">(exemplo editável)</span>
              </h3>
              <p className="mt-1 text-sm text-giz-100/85">{cursoDetalhe.observacao}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-5">
                {AREAS.map((area) => (
                  <label key={area.id} className="block text-sm">
                    <span className="font-semibold">
                      {area.sigla} · peso
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={10}
                      step={0.5}
                      aria-label={`Peso de ${area.nome} em ${cursoDetalhe.nome}`}
                      value={cursoDetalhe.pesos[area.id]}
                      onChange={(e) => mudarPeso(cursoDetalhe.id, area.id, e.target.value)}
                      className="mt-1 w-full rounded-lg border border-quadro-700 bg-quadro-950 px-2 py-1.5 text-center font-mono text-giz-50"
                    />
                    <span className="mt-1 block text-xs text-giz-100/70">
                      +50 pts aqui = +{formatarNota(ganho[area.id])} na média
                    </span>
                  </label>
                ))}
              </div>
              <p className="mt-4 text-sm">
                Neste curso, a área que mais rende é{' '}
                <strong className="text-marca-300">
                  {AREAS.find((a) => a.id === areaTop)?.nome}
                </strong>
                . Melhor edição agora: <strong>Enem {resultadoDetalhe.melhorEdicao}</strong> com{' '}
                <strong className="font-mono">{formatarNota(resultadoDetalhe.melhorMedia)}</strong>.
              </p>
            </div>
          </section>

          <section aria-labelledby="titulo-estrategia" className="rounded-3xl border border-quadro-700 bg-quadro-900/80 p-5 sm:p-7">
            <h2 id="titulo-estrategia" className="font-display text-2xl font-bold">
              3 · Estratégia das 2 opções
            </h2>
            <p className="mt-1 text-sm text-giz-100/80">
              No Sisu você escolhe 2 opções, e a 2ª só é chamada se você não passar na 1ª. A{' '}
              <strong>nota de referência</strong> abaixo é um número que <em>você</em> define para
              treinar a decisão (começa com um exemplo), não é nota de corte oficial, que só
              existe durante a inscrição.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {(
                [
                  { rotulo: '1ª opção', curso: curso1, avaliacao: estrategia.opcao1, chave: 'opcao1' as const },
                  { rotulo: '2ª opção', curso: curso2, avaliacao: estrategia.opcao2, chave: 'opcao2' as const },
                ]
              ).map(({ rotulo, curso, avaliacao, chave }) => (
                <article key={chave} className="rounded-2xl border border-quadro-700 bg-quadro-950/60 p-4">
                  <label className="block text-sm font-bold text-azulgiz-300">
                    {rotulo}
                    <select
                      aria-label={`Curso da ${rotulo}`}
                      value={curso.id}
                      onChange={(e) => setEstado((atual) => ({ ...atual, [chave]: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-quadro-700 bg-quadro-900 px-2 py-2 text-giz-50"
                    >
                      {cursosComPesos.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="mt-3 block text-sm">
                    Nota de referência que você define (exemplo, não é corte oficial)
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={1000}
                      aria-label={`Nota de referência da ${rotulo}`}
                      value={estado.referencias[curso.id] ?? 0}
                      onChange={(e) => mudarReferencia(curso.id, e.target.value)}
                      className="mt-1 w-32 rounded-lg border border-quadro-700 bg-quadro-900 px-2 py-1.5 text-center font-mono text-giz-50"
                    />
                  </label>
                  <p className="mt-3 text-sm">
                    Melhor edição: <strong>Enem {avaliacao.melhorEdicao}</strong> · média{' '}
                    <strong className="font-mono">{formatarNota(avaliacao.melhorMedia)}</strong> ·
                    margem{' '}
                    <strong className={avaliacao.margem >= 0 ? 'text-azulgiz-300' : 'text-coral-400'}>
                      {avaliacao.margem >= 0 ? '+' : ''}
                      {formatarNota(avaliacao.margem)}
                    </strong>
                  </p>
                  <p className="mt-1 inline-block rounded-full bg-quadro-800 px-3 py-1 text-sm font-bold text-marca-300">
                    {ROTULO_PERFIL[avaliacao.perfil]}
                  </p>
                </article>
              ))}
            </div>
            <p className="mt-5 rounded-2xl bg-marca-400 p-4 font-semibold text-quadro-950">
              {estrategia.veredito}
            </p>
            {estrategia.alertas.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-coral-400">
                {estrategia.alertas.map((alerta) => (
                  <li key={alerta}>{alerta}</li>
                ))}
              </ul>
            )}
          </section>
        </main>
      )}

      {aba === 'Desafio' && (
        <main className="mt-8 rounded-3xl border border-quadro-700 bg-quadro-900/80 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-bold">Desafio: qual edição vence?</h2>
          <p className="mt-1 text-sm text-giz-100/80">
            Um candidato fictício, um curso de exemplo com pesos. Antes de revelar, aposte na
            edição que rende a maior média ponderada. Disputa apertada vale mais pontos.
          </p>
          <p className="mt-4 text-sm">
            Pontos: <strong className="font-mono text-marca-300">{estado.pontos}</strong> · Acertos:{' '}
            <strong>
              {estado.acertos}/{estado.tentativas}
            </strong>{' '}
            · Nível: <strong>{nivelPorPontos(estado.pontos)}</strong>
          </p>

          <h3 className="font-display mt-6 text-xl font-bold">
            {desafio.curso.nome}{' '}
            <span className="text-sm font-normal text-azulgiz-300">
              pesos:{' '}
              {AREAS.map((a) => `${a.sigla} ${desafio.curso.pesos[a.id]}`).join(' · ')}
            </span>
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr>
                  <th scope="col" className="p-2 text-left text-azulgiz-300">Área</th>
                  {EDICOES.map((edicao) => (
                    <th key={edicao} scope="col" className="p-2 text-center text-azulgiz-300">
                      Enem {edicao}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area.id} className="border-t border-quadro-700/60">
                    <th scope="row" className="p-2 text-left font-semibold">{area.nome}</th>
                    {EDICOES.map((edicao) => (
                      <td key={edicao} className="p-2 text-center font-mono">
                        {desafio.notas[edicao][area.id]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {EDICOES.map((edicao) => (
              <button
                key={edicao}
                type="button"
                disabled={palpite !== null}
                onClick={() => responderDesafio(edicao)}
                className={`rounded-full px-5 py-2.5 font-bold transition ${
                  palpite === edicao
                    ? edicao === desafio.resposta
                      ? 'bg-azulgiz-400 text-quadro-950'
                      : 'bg-coral-500 text-quadro-950'
                    : 'border border-marca-400 text-marca-300 hover:bg-marca-400 hover:text-quadro-950 disabled:opacity-50'
                }`}
              >
                Aposto no Enem {edicao}
              </button>
            ))}
          </div>

          {palpite !== null && (
            <div className="mt-6 rounded-2xl border border-dashed border-marca-400/70 p-4" role="status">
              <p className="font-semibold">
                {palpite === desafio.resposta
                  ? `Acertou! A edição de ${desafio.resposta} vence neste curso, por ${formatarNota(desafio.vantagem)} pontos.`
                  : `Não foi dessa vez: quem vence é a edição de ${desafio.resposta}, por ${formatarNota(desafio.vantagem)} pontos.`}
              </p>
              <p className="mt-1 text-sm text-giz-100/85">
                O truque é olhar onde estão os pesos grandes: é lá que a nota alta de uma edição
                vira vantagem de verdade.
              </p>
              <button
                type="button"
                onClick={proximoDesafio}
                className="mt-4 rounded-full bg-marca-400 px-5 py-2.5 font-bold text-quadro-950 hover:bg-marca-300"
              >
                Próximo desafio
              </button>
            </div>
          )}
        </main>
      )}

      {aba === 'Plano B' && (
        <main className="mt-8 rounded-3xl border border-quadro-700 bg-quadro-900/80 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-bold">Plano B: Prouni e Fies</h2>
          <p className="mt-1 text-sm text-giz-100/80">
            Se o Sisu não der, a mesma nota pode abrir bolsa (Prouni) ou financiamento (Fies) em
            faculdade particular. Regras gerais abaixo, <strong>confirme sempre no edital
            vigente</strong>; este jogo não promete vaga nem bolsa.
          </p>
          <p className="mt-4 text-sm">
            Sua melhor edição para o plano B é o <strong>Enem {edicaoPlanoB}</strong>: média
            simples <strong className="font-mono">{formatarNota(mediaSimples(estado.notas[edicaoPlanoB]))}</strong>{' '}
            e redação <strong className="font-mono">{estado.notas[edicaoPlanoB].redacao}</strong>.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Renda familiar por pessoa (em salários mínimos)
              <input
                type="number"
                inputMode="decimal"
                min={0}
                max={20}
                step={0.1}
                aria-label="Renda familiar por pessoa em salários mínimos"
                value={rendaSM}
                onChange={(e) => setRendaSM(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-32 rounded-lg border border-quadro-700 bg-quadro-950 px-2 py-1.5 text-center font-mono text-giz-50"
              />
              <span className="mt-1 block text-xs font-normal text-giz-100/70">
                Some a renda de todos em casa e divida pelo número de pessoas.
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm font-semibold">
              <input
                type="checkbox"
                checked={escolaPublica}
                onChange={(e) => setEscolaPublica(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[#ffd23f]"
              />
              <span>
                Fiz todo o ensino médio em escola pública (ou como bolsista integral em escola
                particular)
              </span>
            </label>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { nome: 'Prouni bolsa integral', ok: planoB.prouniIntegral, detalhe: 'Renda até 1,5 SM por pessoa' },
              { nome: 'Prouni bolsa parcial', ok: planoB.prouniParcial, detalhe: 'Renda até 3 SM por pessoa' },
              { nome: 'Fies (financiamento)', ok: planoB.fies, detalhe: 'Renda até 3 SM por pessoa' },
            ].map((item) => (
              <article
                key={item.nome}
                className={`rounded-2xl border p-4 ${
                  item.ok ? 'border-azulgiz-400 bg-quadro-800' : 'border-quadro-700 bg-quadro-950/60 opacity-75'
                }`}
              >
                <h3 className="font-display text-lg font-bold">{item.nome}</h3>
                <p className="text-sm text-giz-100/80">{item.detalhe}</p>
                <p className={`mt-2 font-bold ${item.ok ? 'text-azulgiz-300' : 'text-coral-400'}`}>
                  {item.ok ? 'Perfil dentro da regra geral' : 'Fora da regra geral, do jeito que está'}
                </p>
              </article>
            ))}
          </div>
          <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-giz-100/90">
            {planoB.motivos.map((motivo) => (
              <li key={motivo}>{motivo}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-giz-100/75">
            Média mínima geral de 450 e redação acima de zero valem para os dois programas. Prazos,
            documentos e modalidades de concorrência mudam por edital: anote as datas oficiais de
            janeiro e não deixe para o último dia.
          </p>
        </main>
      )}

      {aba === 'Regras e fontes' && (
        <main className="mt-8 rounded-3xl border border-quadro-700 bg-quadro-900/80 p-5 text-sm leading-relaxed sm:p-7">
          <h2 className="font-display text-2xl font-bold">Regras do jogo e fontes</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              <strong>A regra das três notas:</strong> no Sisu 2027, o candidato pode usar as notas
              do Enem 2024, 2025 e 2026; para cada curso, vale a edição com a maior média
              ponderada pelos pesos daquele curso. Confira o edital e o termo de adesão da
              instituição no portal oficial do MEC (acessounico.mec.gov.br).
            </li>
            <li>
              <strong>Pesos e cursos aqui são exemplos editáveis.</strong> Peso real é por
              instituição e curso; alguns cursos também têm nota mínima por área. Este jogo não
              reproduz tabela oficial nenhuma.
            </li>
            <li>
              <strong>Nota de referência não é nota de corte.</strong> Corte só existe durante a
              inscrição, muda todo dia conforme as escolhas dos candidatos e depende da
              modalidade de concorrência. Aqui a referência serve só para treinar a decisão.
            </li>
            <li>
              <strong>2 opções:</strong> a 2ª opção só é considerada se você não for selecionado
              na 1ª. Por isso o par sonho + segurança costuma ser melhor que dois sonhos ou duas
              seguranças.
            </li>
            <li>
              <strong>Plano B:</strong> Prouni (bolsa integral até 1,5 salário mínimo por pessoa;
              parcial até 3) e Fies (financiamento até 3) pedem, em regra, média de pelo menos
              450 e redação acima de zero. Edital vigente manda.
            </li>
            <li>
              <strong>Privacidade:</strong> suas notas e pontos ficam só no seu aparelho
              (localStorage). Sem conta, sem servidor, sem rastreador. Apague quando quiser no
              botão abaixo.
            </li>
          </ul>
          <button
            type="button"
            onClick={reiniciar}
            className="mt-6 rounded-full border border-coral-400 px-5 py-2.5 font-bold text-coral-400 hover:bg-coral-500 hover:text-quadro-950"
          >
            Apagar meus dados e voltar aos exemplos
          </button>
        </main>
      )}

      <footer className="mt-10 text-center text-xs text-giz-100/60">
        <p>
          Jogo educativo gratuito, feito para a janela curta de janeiro. Não é o site oficial do
          Sisu, do Prouni ou do Fies, inscrição de verdade, só nos canais oficiais do MEC.
        </p>
      </footer>
    </div>
  );
}
