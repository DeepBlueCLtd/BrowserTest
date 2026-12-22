<?xml version="1.0" encoding="UTF-8"?>
<!-- customTopicPage.xsl, plus the course list the Course map layout draws from -->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:qd="http://deepbluec.com/ns/sonar-quiz" exclude-result-prefixes="#all" version="2.0">

    <xsl:import href="customTopicPage.xsl"/>
    <xsl:import href="inc/courseList.xsl"/>

    <xsl:template name="qd:layout-config">
        <xsl:call-template name="qd:course-list"/>
    </xsl:template>

</xsl:stylesheet>
