# Zabbix Monitoring Setup Guide

This project provides a Docker-based setup for Zabbix (with Nginx and MySQL) and configuration for monitoring AKS and sending notifications to MS Teams.

## Prerequisites
- Docker and Docker Compose installed.
- Access to an AKS cluster (kubectl configured).
- SMTP credentials for Email.
- Microsoft Teams Incoming Webhook URL.

## 1. Start Zabbix Server
1. Navigate to `zabbix-setup`:
   ```bash
   cd zabbix-setup
   ```
2. Edit `.env` to set your passwords and database users unless you use the defaults.
3. Start the stack:
   ```bash
   docker-compose up -d
   ```
4. Access the UI at `http://localhost:8080`.
   - Default login: `Admin` / `zabbix`

## 2. Monitor AKS
To monitor your AKS containers, deploy the Zabbix Agent DaemonSet.

1. Edit `aks/zabbix-agent.yaml`:
   - Replace `YOUR_ZABBIX_SERVER_IP_OR_DNS` with the IP/Hostname of your Zabbix server reachable from the AKS cluster.
2. Apply the manifest:
   ```bash
   kubectl apply -f aks/zabbix-agent.yaml
   ```
3. In Zabbix UI, create a "Discovery Rule" or check "Hosts" to ensure agents are registering (if auto-registration is enabled) or add them manually.

## 3. Configure Notifications

### Email (SMTP)
1. Go to **Administration** > **Media types** > **Email**.
2. Set your SMTP server, port, and authentication details.
3. Assign this Media Type to your user in **Administration** > **Users** > **Media**.

### Microsoft Teams
1. Go to **Administration** > **Media types**.
2. Create a new media type "Teams Webhook".
3. **Type**: Webhook.
4. **Parameters**:
   - `webhook_url`: <Your Teams Webhook URL>
   - `event_value`: {EVENT.VALUE}
   - `event_name`: {EVENT.NAME}
   - `host_name`: {HOST.NAME}
   - `event_severity`: {EVENT.SEVERITY}
   - `event_time`: {EVENT.TIME}
   - `event_opdata`: {EVENT.OPDATA}
   - `trigger_url`: {TRIGGER.URL}
5. **Script**: Copy the content of `notifications/teams-webhook.js`.
6. Save and test.

## Directory Structure
- `docker-compose.yml`: Main stack definition.
- `.env`: Environment variables.
- `aks/`: Kubernetes manifests.
- `notifications/`: Notification scripts.
