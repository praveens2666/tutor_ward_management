<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" 
      xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

  <!-- Match the root -->
  <xsl:template match="/students">
    <html>
      <head>
        <title>Student Table</title>
      </head>
      <body>
        <h2>Student Details</h2>
        <table border="1" cellpadding="5" cellspacing="0">
          <tr bgcolor="#cccccc">
            <th>Full Name</th>
            <th>Year</th>
            <th>Department</th>
            <th>Semester</th>
            <th>Previous CGPA</th>
            <th>Current SGPA</th>
          </tr>
          <!-- Loop through each student -->
          <xsl:for-each select="student">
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
