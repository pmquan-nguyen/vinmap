// GET api/status: which parts of the server are set up. Without them the page uses keywords and hides the report button.
import { reply } from './guard.js';
export const get = ({ env }) => reply({ ai: !!env.AI, reports: !!env.DB });
