import { HealthCheckService } from '../src/health-check/health-check.service';

describe('HealthCheckService', () => {
  it('reports the process as running with an ISO timestamp', () => {
    const result = new HealthCheckService().getStatus();

    expect(result.status).toBe('success');
    expect(result.message).toBe('GHG Mail Campaign API is running.');
    expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });
});
