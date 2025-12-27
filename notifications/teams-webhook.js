var Teams = {
    post: function(request, url) {
        request.addHeader('Content-Type: application/json');
        var response = request.post(url, JSON.stringify(params));
        return response;
    }
};

try {
    var params = JSON.parse(value);
    
    // Check if webhook_url is present
    if (!params.webhook_url) {
        throw 'Missing webhook_url parameter';
    }
    
    var url = params.webhook_url;
    
    // Construct the payload for MS Teams
    var payload = {
        "@type": "MessageCard",
        "@context": "http://schema.org/extensions",
        "themeColor": params.event_value == 1 ? "FF0000" : "00FF00", // Red for problem, Green for recovery
        "summary": params.event_name,
        "sections": [{
            "activityTitle": params.event_name,
            "activitySubtitle": "Host: " + params.host_name,
            "activityImage": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Zabbix_logo_square.svg/1024px-Zabbix_logo_square.svg.png",
            "facts": [
                { "name": "Severity", "value": params.event_severity },
                { "name": "Event time", "value": params.event_time },
                { "name": "Status", "value": params.event_value == 1 ? "PROBLEM" : "RESOLVED" },
                { "name": "Operational Data", "value": params.event_opdata }
            ],
            "markdown": true
        }],
        "potentialAction": [{
            "@type": "OpenUri",
            "name": "View in Zabbix",
            "targets": [{ "os": "default", "uri": params.trigger_url }]
        }]
    };
    
    // Zabbix 4.4+ Webhook format requires returning the payload logic inside the request
    // But typically we format the payload and send it.
    
    // For Zabbix native webhook, we just use request object passed in context
    var req = new HttpRequest();
    req.addHeader('Content-Type: application/json');
    
    var resp = req.post(url, JSON.stringify(payload));
    
    if (req.getStatus() != 200) {
        throw 'Response code: ' + req.getStatus();
    }
    
    return 'OK';
} catch (error) {
    Zabbix.log(3, 'Teams Webhook notification failed : ' + error);
    throw 'Teams Webhook notification failed : ' + error;
}
