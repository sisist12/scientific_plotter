document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('plot-form');
    const equationInput = document.getElementById('equation');
    const xMinInput = document.getElementById('x-min');
    const xMaxInput = document.getElementById('x-max');
    const yMinInput = document.getElementById('y-min');
    const yMaxInput = document.getElementById('y-max');
    const errorMessage = document.getElementById('error-message');
    const plotDiv = document.getElementById('plot');

    // Initial plot
    drawPlot();

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        drawPlot();
    });

    function drawPlot() {
        // Clear previous errors
        errorMessage.classList.add('hidden');
        errorMessage.textContent = '';

        const expressionStr = equationInput.value;
        const xMin = parseFloat(xMinInput.value);
        const xMax = parseFloat(xMaxInput.value);

        if (isNaN(xMin) || isNaN(xMax) || xMin >= xMax) {
            showError('Invalid X range. Make sure X Min is less than X Max.');
            return;
        }

        try {
            // Compile the expression
            const compiledExpression = math.compile(expressionStr);

            // Generate x and y values
            const xValues = [];
            const yValues = [];
            
            // Determine a reasonable step size based on the range (e.g., 500 points)
            const numPoints = 500;
            const step = (xMax - xMin) / numPoints;

            for (let x = xMin; x <= xMax; x += step) {
                xValues.push(x);
                try {
                    // Evaluate the expression for the current x
                    const y = compiledExpression.evaluate({ x: x });
                    yValues.push(y);
                } catch (evalError) {
                    // Handle cases where the function is undefined (e.g., 1/0, log(-1) in some domains if not using complex)
                    yValues.push(null); 
                }
            }

            // Prepare the trace for Plotly
            const trace = {
                x: xValues,
                y: yValues,
                type: 'scatter',
                mode: 'lines',
                line: {
                    color: '#007bff',
                    width: 2
                },
                name: `f(x) = ${expressionStr}`
            };

            const data = [trace];

            // Prepare layout
            const layout = {
                title: `Plot of f(x) = ${expressionStr}`,
                xaxis: {
                    title: 'x',
                    range: [xMin, xMax]
                },
                yaxis: {
                    title: 'f(x)'
                },
                margin: { t: 50, l: 50, r: 50, b: 50 },
                hovermode: 'closest'
            };

            // Handle optional Y range
            const yMin = parseFloat(yMinInput.value);
            const yMax = parseFloat(yMaxInput.value);

            if (!isNaN(yMin) && !isNaN(yMax) && yMin < yMax) {
                layout.yaxis.range = [yMin, yMax];
            } else if (!isNaN(yMin) && isNaN(yMax)) {
                 layout.yaxis.range = [yMin, null]; // let max auto scale
            } else if (isNaN(yMin) && !isNaN(yMax)) {
                 layout.yaxis.range = [null, yMax]; // let min auto scale
            }

            // Config
            const config = {
                responsive: true,
                displayModeBar: true
            };

            // Render plot
            Plotly.newPlot(plotDiv, data, layout, config);

        } catch (error) {
            showError(`Error parsing equation: ${error.message}`);
        }
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
        // If there's an error, maybe clear the plot or leave it as is?
        // Plotly.purge(plotDiv);
    }
});