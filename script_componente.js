class AulasComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Ajuste aqui o dia que deseja filtrar (ex.: "seg", "ter", "qua", ...)
    this.hoje = 'ter';
    this._cssInjected = false;
  }

  connectedCallback() {
    this.loadData();
  }

  async loadData() {
    try {
      const response = await fetch('aulas.json');
      
      // Verifica se a resposta foi bem-sucedida (status 200-299)
      if (!response.ok) {
          throw new Error(`Erro de HTTP: ${response.status}`);
      }

      const aulas = await response.json();
      this.render(aulas);
    } catch (error) {
      // Esta mensagem de erro será exibida no componente caso o aulas.json não seja encontrado.
      console.error('Erro ao carregar os dados das aulas:', error);
      this.shadowRoot.innerHTML = `<p style="color:#b00020; padding: 20px; margin: 0; font-family: system-ui;">Falha ao carregar aulas.json</p>`;
    }
  }

  getNotaColor(notaStr) {
    // Garante que a nota seja um número para a comparação
    const n = parseFloat(String(notaStr).replace(',', '.'));
    
    if (isNaN(n)) return '#126ae2';     // azul (fallback)
    if (n < 6) return '#e53935';        // vermelho (nota < 6)
    if (n < 8) return '#fb8c00';        // laranja (6 <= nota < 8)
    return '#2e7d32';                   // verde (nota >= 8)
  }

  render(aulas) {
    // Filtra as aulas do dia, conforme instrução do enunciado
    const aulasDia = (aulas || []).filter(
      a => String(a.data).trim().toLowerCase() === this.hoje
    );

    // injeta CSS do componente dentro do Shadow DOM (uma vez só)
    if (!this._cssInjected) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'styles_componente.css';
      this.shadowRoot.appendChild(link);
      this._cssInjected = true;
    }

    // monta os cartões
    const html = `
      ${aulasDia.map(a => {
        const notaColor = this.getNotaColor(a.nota);
        // Controla a exibição do chip de PROVA
        const provaDisplay = a.prova_alert ? '' : 'display: none;';
        return `
          <div class="comp-aula">
            <div class="lable-prova p_lable" style="${provaDisplay}">
              PROVA: <b>${a.prova}</b>
            </div>
            <div class="titulo_aula">${a.disciplina}</div>
            <p class="p">Local e Horário: <b>${a.local} - ${a.horario}</b></p>
            <div class="lables">
              <div class="lable-frequencia p_lable">FALTAS: <b>${a.frequencia}</b></div>
              <div class="lable-nota p_lable" style="background-color: ${notaColor};">
                CR: <b>${a.nota}</b>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    `;

    // Limpa o conteúdo anterior do Shadow DOM e adiciona o novo HTML
    // (Isso impede duplicação caso o render seja chamado mais de uma vez)
    this.shadowRoot.innerHTML = '';
    
    // Re-injeta o CSS antes do conteúdo HTML
    if (this._cssInjected && this.shadowRoot.querySelector('link') == null) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'styles_componente.css';
      this.shadowRoot.appendChild(link);
    }

    this.shadowRoot.innerHTML += html;
  }
}

customElements.define('aulas-component', AulasComponent);