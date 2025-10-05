import { DealStage } from './types';

export const STAGE_TIME_THRESHOLDS: { [key in DealStage]?: number } = {
    [DealStage.PROSPECTING]: 30,
    [DealStage.QUALIFICATION]: 20,
    [DealStage.PROPOSAL]: 25,
    [DealStage.NEGOTIATION]: 15,
};
