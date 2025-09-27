import { config } from 'dotenv';
config();

import '@/ai/flows/real-time-pose-feedback.ts';
import '@/ai/flows/summarize-uploaded-pose.ts';
import '@/ai/flows/get-pose-benefits.ts';
