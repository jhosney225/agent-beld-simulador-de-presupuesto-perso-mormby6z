const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");

const client = new Anthropic();
const conversationHistory = [];

const systemPrompt = `Eres un asistente experto en finanzas personales y presupuestación. Tu rol es ayudar a los usuarios a crear y gestionar un simulador de presupuesto personal mensual.

Puedes ayudar con:
1. Crear categorías de gastos (alimentación, transporte, ocio, etc.)
2. Registrar ingresos y gastos
3. Calcular el balance mensual
4. Proporcionar análisis de gastos
5. Sugerir formas de ahorrar
6. Proyectar gastos futuros
7. Generar reportes de presupuesto

Cuando el usuario te pida crear un presupuesto, mantén un registro estructurado.
Siempre sé claro, preciso y proporciona números específicos.
Si el usuario proporciona datos financieros, ayúdale a interpretarlos y a tomar decisiones informadas.`;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function chat(userMessage) {
  conversationHistory.push({
    role: "user",
    content: userMessage,
  });

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    system: systemPrompt,
    messages: conversationHistory,
  });

  const assistantMessage = response.content[0].text;
  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  return assistantMessage;
}

async function main() {
  console.log("╔════════════════════════════════════════════════════╗");
  console.log("║   SIMULADOR DE PRESUPUESTO PERSONAL MENSUAL       ║");
  console.log("║   Asistente de Finanzas Personales Inteligente    ║");
  console.log("╚════════════════════════════════════════════════════╝\n");

  console.log("Bienvenido al simulador de presupuesto personal.");
  console.log("Puedo ayudarte a:");
  console.log("  • Crear un presupuesto mensual");
  console.log("  • Registrar gastos e ingresos");
  console.log("  • Analizar tus finanzas");
  console.log("  • Recibir recomendaciones de ahorro");
  console.log("  • Generar reportes financieros\n");
  console.log('Escribe "salir" para terminar la conversación.\n');

  // Mensaje inicial del asistente
  const initialMessage = await chat(
    "Hola, soy tu asistente de finanzas personales. Voy a ayudarte a crear y gestionar tu presupuesto mensual. ¿Qué te gustaría hacer primero? ¿Crear un nuevo presupuesto, registrar gastos, o analizar un presupuesto existente?"
  );
  console.log(`Asistente: ${initialMessage}\n`);

  // Loop de conversación
  while (true) {
    const userInput = await prompt("Tú: ");

    if (userInput.toLowerCase() === "salir") {
      console.log(
        "\nAsistente: ¡Gracias por usar el simulador de presupuesto! Recuerda revisar tus gastos regularmente. ¡Hasta pronto!"
      );
      rl.close();
      break;
    }

    if (userInput.trim() === "") {
      continue;
    }

    try {
      const response = await chat(userInput);
      console.log(`\nAsistente: ${response}\n`);
    } catch (error) {
      console.error("Error al procesar la solicitud:", error);
      rl.close();
      break;
    }
  }
}

main();