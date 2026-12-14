#!/bin/bash
# One-time setup. Run in Azure Cloud Shell (Bash): bash azure-bootstrap.sh
set -euo pipefail

LOCATION="${LOCATION:-southeastasia}"
STATE_RG="tutor-fee-tfstate-rg"

SUB_ID=$(az account show --query id -o tsv)
TENANT_ID=$(az account show --query tenantId -o tsv)
STORAGE="tftutor$(echo -n "$SUB_ID" | sha1sum | cut -c1-12)"

for ns in Microsoft.Storage Microsoft.Compute Microsoft.Network; do
  az provider register --namespace "$ns" --wait
done

az group create -n "$STATE_RG" -l "$LOCATION" -o none
az storage account create -n "$STORAGE" -g "$STATE_RG" -l "$LOCATION" \
  --sku Standard_LRS --min-tls-version TLS1_2 --allow-blob-public-access false -o none
KEY=$(az storage account keys list -n "$STORAGE" -g "$STATE_RG" --query '[0].value' -o tsv)
az storage container create -n tfstate --account-name "$STORAGE" --account-key "$KEY" -o none

# Service principal that Jenkins logs in with
read -r CLIENT_ID CLIENT_SECRET < <(az ad sp create-for-rbac -n tutor-fee-jenkins \
  --role Contributor --scopes "/subscriptions/$SUB_ID" --query '[appId,password]' -o tsv | paste -sd' ')

cat <<OUT

Add these in Jenkins as "Secret text" credentials (ID = left column).
Do NOT commit, screenshot or share them.

azure-client-id          $CLIENT_ID
azure-client-secret      $CLIENT_SECRET
azure-tenant-id          $TENANT_ID
azure-subscription-id    $SUB_ID
tfstate-storage-account  $STORAGE
OUT
