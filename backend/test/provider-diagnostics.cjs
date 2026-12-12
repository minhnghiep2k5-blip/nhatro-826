// Return only fixed diagnostic labels. Never return provider message/metadata.
function classifyProviderFailure(httpStatus, body) {
  const message=typeof body?.error?.message==='string'?body.error.message.toLowerCase():'';
  let category='PROVIDER_REJECTED';
  if(/reported as leaked|api key.*leaked/.test(message))category='KEY_REPORTED_LEAKED';
  else if(/api key.*expired/.test(message))category='KEY_EXPIRED';
  else if(/api key not valid|api_key_invalid|invalid api key/.test(message))category='KEY_INVALID';
  else if(/has not been used.*before or it is disabled|api.*not enabled|service.*disabled/.test(message))category='API_NOT_ENABLED';
  else if(/location.*not supported|country.*not supported/.test(message))category='LOCATION_NOT_SUPPORTED';
  else if(/referer.*blocked|ip.*blocked|api key.*blocked|api key.*restriction/.test(message))category='KEY_RESTRICTED';
  else if(httpStatus===429)category='RATE_OR_QUOTA_LIMIT';
  else if(httpStatus===401)category='AUTHENTICATION_REJECTED';
  else if(httpStatus===403)category='ACCESS_DENIED';
  return {httpStatus,category};
}
module.exports={classifyProviderFailure};
