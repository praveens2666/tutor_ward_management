<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
  <xsl:output method="html" indent="yes"/>

  <xsl:template match="/">
    <html>
      <head>
        <meta charset="utf-8"/>
        <title>Students</title>
        <style>
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #ccc; padding: 8px; }
          th { background: #f2f2f2; }
        </style>
      </head>
      <body>
        <h1>Students</h1>
        <table>
          <tr>
            <th>Full Name</th>
            <th>Year</th>
            <th>Department</th>
            <th>Semester</th>
            <th>Prev CGPA</th>
            <th>Curr SGPA</th>
          </tr>
          <xsl:for-each select="students/student">
            <tr>
              <td><xsl:value-of select="fullName"/></td>
              <td><xsl:value-of select="year"/></td>
              <td><xsl:value-of select="department"/></td>
              <td><xsl:value-of select="semester"/></td>
              <td><xsl:value-of select="previousCGPA"/></td>
              <td><xsl:value-of select="currentSGPA"/></td>
            </tr>
          </xsl:for-each>
        </table>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
