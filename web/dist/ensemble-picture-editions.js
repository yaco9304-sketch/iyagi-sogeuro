export const emperorProposalPilot = 'ensemble-v16-emperor-pilot';
export const responsiveEdition = 'ensemble-v17';

export const echoEdition = 'ensemble-v18';

export function hasResponsiveScenes(edition) {
 return edition === responsiveEdition || edition === echoEdition;
}

export function hasProposalScenes(edition) {
 return edition === emperorProposalPilot || hasResponsiveScenes(edition);
}

export function hasPictureScenes(edition) {
 return edition === 'ensemble-v16' || hasProposalScenes(edition);
}
