document.addEventListener('DOMContentLoaded', () => {
    // --- LÓGICA DO SELETOR DE TEMA ---
    const themeToggle = document.getElementById('theme-toggle');
    const docElement = document.documentElement;

    // Verifica tema salvo no localStorage ou preferência do sistema
    const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    docElement.setAttribute('data-theme', savedTheme);
    themeToggle.checked = savedTheme === 'dark';

    themeToggle.addEventListener('change', () => {
        const targetTheme = themeToggle.checked ? 'dark' : 'light';
        docElement.setAttribute('data-theme', targetTheme);
        localStorage.setItem('theme', targetTheme);
    });

    // --- LÓGICA DO SORTEADOR ---
    const form = document.getElementById('sorter-form');
    const fileInput = document.getElementById('file-input');
    const fileNameDisplay = document.getElementById('file-name-display');
    const modeSelect = document.getElementById('sort-mode');
    const valueInput = document.getElementById('sort-value');
    const valueLabel = document.getElementById('sort-value-label');
    const resultsContainer = document.getElementById('results-container');
    
    let studentList = [];

    // Função para embaralhar um array (Fisher-Yates)
    const shuffle = (array) => {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    };

    // Atualiza nome do arquivo na tela
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            fileNameDisplay.textContent = `Arquivo selecionado: ${fileInput.files[0].name}`;
        } else {
            fileNameDisplay.textContent = '';
        }
    });
    
    // Atualiza o label do input de valor conforme o modo
    modeSelect.addEventListener('change', () => {
        valueLabel.textContent = modeSelect.value === 'tamanho' 
            ? 'Tamanho de cada grupo' 
            : 'Quantidade total de grupos';
    });

    // Evento principal de envio do formulário
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        resultsContainer.innerHTML = ""; // Limpa resultados anteriores

        const file = fileInput.files[0];
        if (!file) {
            displayError("Nenhum arquivo foi selecionado.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            studentList = event.target.result
                .split('\n')
                .map(line => line.trim())
                .filter(line => line.length > 0);

            if (studentList.length === 0) {
                displayError("O arquivo está vazio ou não contém nomes válidos.");
                return;
            }
            
            performSort();
        };
        reader.readAsText(file);
    });

    const performSort = () => {
        const mode = modeSelect.value;
        const value = parseInt(valueInput.value, 10);
        const numStudents = studentList.length;

        // Validações
        if (!value || value < 1) {
            displayError("O valor para o sorteio deve ser de no mínimo 1.");
            return;
        }
        if (mode === 'tamanho' && value > numStudents) {
            displayError("O tamanho do grupo não pode ser maior que o número total de alunos.");
            return;
        }
        if (mode === 'quantidade' && value > numStudents) {
            displayError("A quantidade de grupos não pode ser maior que o número de alunos.");
            return;
        }

        shuffle(studentList);
        let groups = [];

        if (mode === 'tamanho') {
            for (let i = 0; i < numStudents; i += value) {
                groups.push(studentList.slice(i, i + value));
            }
        } else { // modo === 'quantidade'
            const numGroups = value;
            const baseSize = Math.floor(numStudents / numGroups);
            const remainder = numStudents % numGroups;
            let currentPosition = 0;
            for (let i = 0; i < numGroups; i++) {
                const groupSize = baseSize + (i < remainder ? 1 : 0);
                groups.push(studentList.slice(currentPosition, currentPosition + groupSize));
                currentPosition += groupSize;
            }
        }
        
        displayResults(groups);
    };

    const displayError = (message) => {
        resultsContainer.innerHTML = `<div class="error-message">${message}</div>`;
    };

    const displayResults = (groups) => {
        let html = `
            <h2 class="results-header">Grupos Sorteados:</h2>
            <div class="groups-grid">
        `;

        groups.forEach((group, index) => {
            html += `
                <div class="group-card">
                    <h3>Grupo ${index + 1}</h3>
                    <ul>
                        ${group.map(student => `<li>${escapeHTML(student)}</li>`).join('')}
                    </ul>
                </div>
            `;
        });

        html += '</div>';
        html += `<button id="resort-button" class="resort-button">Sortear Novamente</button>`;
        resultsContainer.innerHTML = html;

        // Adiciona evento ao novo botão
        document.getElementById('resort-button').addEventListener('click', () => {
            // Apenas re-embaralha e re-divide, não precisa ler o arquivo de novo
            if (studentList.length > 0) {
                performSort();
            }
        });
    };
    
    // Função para evitar injeção de HTML
    const escapeHTML = (str) => str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
});