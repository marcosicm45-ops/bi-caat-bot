
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const command = new SlashCommandBuilder()
  .setName("hierarquia")
  .setDescription("Publicar a hierarquia do BI CAAT")
  .addStringOption(option =>
    option.setName("conteudo")
      .setDescription("Conteúdo atualizado da hierarquia")
      .setRequired(true)
      .setMaxLength(4000)
  )
  .setDefaultMemberPermissions(
    PermissionFlagsBits.ManageGuild
  );

async function start() {
  if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
    throw new Error("Configure as variáveis privadas do bot.");
  }

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: [command.toJSON()] }
  );

  await client.login(TOKEN);
}

client.once("ready", () => {
  console.log(`BI CAAT conectado: ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "hierarquia") return;

  const authorized = interaction.memberPermissions?.has(
    PermissionFlagsBits.ManageGuild
  );

  if (!authorized) {
    return interaction.reply({
      content: "Acesso não autorizado.",
      ephemeral: true
    });
  }

  const content = interaction.options.getString("conteudo");

  const embed = new EmbedBuilder()
    .setColor("#B88632")
    .setTitle("BI CAAT | HIERARQUIA")
    .setDescription(content)
    .setFooter({
      text: "Batalhão de Infantaria de Caatinga"
    })
    .setTimestamp();

  await interaction.channel.send({
    embeds: [embed],
    allowedMentions: { parse: ["roles"] }
  });

  await interaction.reply({
    content: "Hierarquia publicada!",
    ephemeral: true
  });
});

start().catch(console.error);
