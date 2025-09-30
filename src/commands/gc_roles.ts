import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';

export const data = new SlashCommandBuilder()
    .setName('gc_roles')
    .setDescription('Supprime tous les rôles inférieurs au rôle du bot qui ne commencent pas par "_"');

export async function execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;

    await interaction.deferReply({ flags: 64 });

    try {
        const botMember = interaction.guild.members.me;
        if (!botMember) return await interaction.editReply('Impossible de récupérer le membre du bot.');

        const rolesToDelete = interaction.guild.roles.cache
            .filter(role =>
                role.id !== interaction.guild!.id &&
                role.position < botMember.roles.highest.position &&
                !role.name.startsWith('_') &&
                !role.managed
            );

        if (rolesToDelete.size === 0) {
            return await interaction.editReply('Aucun rôle à supprimer.');
        }

        console.log(`[GC_ROLES] Rôles à supprimer: ${rolesToDelete.map(r => r.name).join(', ')}`);

        let deletedCount = 0;

        for (const role of rolesToDelete.values()) {
            try {
                await role.delete('Garbage collector roles command');
                deletedCount++;
            } catch (err) {
                console.warn(`[GC_ROLES] Impossible de supprimer le rôle ${role.name}:`, err);
            }
        }

        await interaction.editReply(`✅ Suppression terminée. ${deletedCount} rôles supprimés.`);
        console.log(`[GC_ROLES] Suppression terminée: ${deletedCount} rôles.`);
    } catch (err) {
        console.error('[GC_ROLES] Erreur:', err);
        await interaction.editReply('❌ Une erreur est survenue lors de la suppression des rôles.');
    }
}
