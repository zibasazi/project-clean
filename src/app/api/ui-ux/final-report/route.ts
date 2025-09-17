import { NextRequest, NextResponse } from 'next/server';
import { finalReportGenerator } from '@/lib/ui-ux/final-report-generator';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'json';

    // Generate comprehensive report
    const report = await finalReportGenerator.generateComprehensiveReport();

    if (format === 'html') {
      const html = finalReportGenerator.exportToHTML();
      return new NextResponse(html, {
        headers: {
          'Content-Type': 'text/html',
          'Content-Disposition': 'attachment; filename="ui-ux-assessment-report.html"'
        }
      });
    }

    if (format === 'json') {
      const json = finalReportGenerator.exportToJSON();
      return new NextResponse(json, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': 'attachment; filename="ui-ux-assessment-report.json"'
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: report,
      message: 'Final report generated successfully'
    });

  } catch (error) {
    console.error('Error generating final report:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate final report',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, format } = body;

    if (action === 'generate') {
      // Generate new report
      const report = await finalReportGenerator.generateComprehensiveReport();
      
      if (format === 'html') {
        const html = finalReportGenerator.exportToHTML();
        return new NextResponse(html, {
          headers: {
            'Content-Type': 'text/html',
            'Content-Disposition': 'attachment; filename="ui-ux-assessment-report.html"'
          }
        });
      }

      if (format === 'json') {
        const json = finalReportGenerator.exportToJSON();
        return new NextResponse(json, {
          headers: {
            'Content-Type': 'application/json',
            'Content-Disposition': 'attachment; filename="ui-ux-assessment-report.json"'
          }
        });
      }

      return NextResponse.json({
        success: true,
        data: report,
        message: 'Final report generated successfully'
      });
    }

    if (action === 'get') {
      // Get current report
      const report = finalReportGenerator.getCurrentReport();
      
      if (!report) {
        return NextResponse.json(
          {
            success: false,
            error: 'No report available. Generate a report first.'
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: report,
        message: 'Current report retrieved successfully'
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Invalid action. Use "generate" or "get".'
      },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error processing final report request:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process request',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
