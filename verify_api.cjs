const http = require('http');

function postAssessment() {
    const data = JSON.stringify({
        id: 'test-id-' + Date.now(),
        assessorId: '123',
        assessorName: 'Test Assessor',
        employeeId: '456',
        employeeName: 'Test Employee',
        scores: { 1: [5, 5, 5] },
        timestamp: Date.now(),
        type: 'individual'
    });

    const options = {
        hostname: 'localhost',
        port: 3001,
        path: '/api/assessments',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };

    const req = http.request(options, (res) => {
        console.log(`POST Status: ${res.statusCode}`);
        let body = '';
        res.on('data', d => body += d);
        res.on('end', () => {
            console.log('POST Response:', body);
            getAssessments();
        });
    });

    req.on('error', (error) => {
        console.error('POST Error:', error);
    });

    req.write(data);
    req.end();
}

function getAssessments() {
    const options = {
        hostname: 'localhost',
        port: 3001,
        path: '/api/assessments',
        method: 'GET'
    };

    const req = http.request(options, (res) => {
        console.log(`GET Status: ${res.statusCode}`);
        let body = '';
        res.on('data', d => body += d);
        res.on('end', () => {
            const data = JSON.parse(body);
            const testEntries = data.filter(d => d.employeeName === 'Test Employee');
            if (testEntries.length > 0) {
                console.log('VERIFICATION SUCCESS: Found saved test assessment.');
            } else {
                console.error('VERIFICATION FAILURE: Test assessment not found.');
            }
        });
    });

    req.on('error', (error) => {
        console.error('GET Error:', error);
    });

    req.end();
}

postAssessment();
